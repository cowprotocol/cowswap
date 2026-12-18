/*
 * Jotai atom labels for Vite development
 *
 * AI generated this transform with the goal of labeling every unlabeled atom
 * in the app.
 *
 * Why we use it
 * - @swc-jotai/debug-label 0.5.0 fails on JSX with SWC 1.16.22.
 *   https://github.com/pmndrs/swc-jotai/issues/59
 * - Vite runs this TypeScript transform after SWC in development.
 *
 * What it labels
 * - Named atom bindings, using the same debugLabel convention as the SWC plugin.
 *   https://github.com/pmndrs/swc-jotai/blob/a938863c5c9a8d3d5af7da68d18199fff596844a/crates/debug_label/src/lib.rs
 * - Both bindings returned by atomWithPartialUpdate.
 * - Internal atoms in selected Jotai dependencies during Vite prebundling.
 */

import ts from 'typescript'

import { readFile } from 'node:fs/promises'

import type { Plugin } from 'vite'

const appAtomFactories = new Set([
  'atom',
  'atomCache',
  'atomEffect',
  'atomFromReduxSelector',
  'atomWithDefault',
  'atomWithIdbStorage',
  'atomWithQuery',
  'atomWithRefresh',
  'atomWithReset',
  'atomWithStorage',
  'alternativeOrderReadWriteAtomFactory',
  'loadable',
  'unwrap',
])
const appAtomCall = new RegExp(`\\b(?:atomWithPartialUpdate|${[...appAtomFactories].join('|')})\\s*\\(`)

const factoryLabelSource: Record<string, 'key' | 'name' | 'debugLabel' | undefined> = {
  atomWithStorage: 'key',
  baseAtomWithQuery: 'name',
  atomWithRefresh: 'name',
  loadable: 'debugLabel',
  unwrap: 'debugLabel',
}

const jotaiDependencies =
  /[\\/](?:jotai[\\/]esm[\\/]vanilla[\\/]utils\.mjs|jotai-effect[\\/]dist[\\/](?:atomEffect|observe)\.js|jotai-tanstack-query[\\/]dist[\\/](?:index\.mjs|_queryClientAtom\.js))$/

export function jotaiDebugLabels(): Plugin {
  return {
    name: 'cow-jotai-debug-labels',
    apply: 'serve',
    config: () => ({
      optimizeDeps: {
        esbuildOptions: {
          plugins: [
            {
              name: 'cow-jotai-scoped-dependency-labels',
              setup(build) {
                build.onLoad({ filter: jotaiDependencies }, async ({ path }) => ({
                  contents: labelAtomBindings(await readFile(path, 'utf8'), path, true).outputText,
                  loader: 'js',
                }))
              },
            },
          ],
        },
      },
    }),
    transform: {
      filter: { id: /\.(?:[jt]sx?|mts)$/, code: appAtomCall },
      handler(code, id) {
        const { outputText, sourceMapText } = labelAtomBindings(code, id, false)
        return { code: outputText, map: sourceMapText }
      },
    },
  }
}

export function labelAtomBindings(code: string, fileName: string, dependency: boolean): ts.TranspileOutput {
  const transformer: ts.TransformerFactory<ts.SourceFile> = (context) => {
    const visit: ts.Visitor = (node) => {
      const result = ts.visitEachChild(node, visit, context)
      if (!ts.isVariableStatement(node)) return result
      const labels = node.declarationList.declarations.flatMap((declaration) =>
        labelsForDeclaration(declaration, dependency),
      )
      return labels.length ? [result, ...labels] : result
    }
    return (file) => ts.visitEachChild(file, visit, context)
  }

  return ts.transpileModule(code, {
    fileName,
    compilerOptions: {
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
      verbatimModuleSyntax: true,
      inlineSources: true,
      inlineSourceMap: dependency,
      sourceMap: !dependency,
    },
    transformers: { before: [transformer] },
  })
}

function dependencyAtomLabel(declaration: ts.VariableDeclaration, name: string): ts.Expression {
  const { factory } = ts
  const owner = ts.findAncestor(declaration, ts.isFunctionDeclaration)
  const ownerName = owner?.name?.text ?? ''
  const source = factoryLabelSource[ownerName]
  const input = owner?.parameters[0]?.name
  if (!source || !input || !ts.isIdentifier(input)) return factory.createStringLiteral(name)

  const prefix = source === 'key' ? input : factory.createPropertyAccessExpression(input, source)
  return factory.createAdd(
    factory.createLogicalOr(prefix, factory.createStringLiteral(ownerName)),
    factory.createStringLiteral('.' + name),
  )
}

function labelsForDeclaration(declaration: ts.VariableDeclaration, dependency: boolean): ts.Statement[] {
  const { name, initializer } = declaration
  if (!initializer || !ts.isCallExpression(initializer)) return []
  const expression = initializer.expression
  const callee = ts.isPropertyAccessExpression(expression) ? expression.name : expression
  if (!ts.isIdentifier(callee)) return []

  if (callee.text === 'atomWithPartialUpdate') return partialUpdateLabels(name)
  if (!ts.isIdentifier(name)) return []
  if (!dependency) return appAtomFactories.has(callee.text) ? [setLabel(name)] : []
  if (callee.text === 'atom') return [setLabel(name, dependencyAtomLabel(declaration, name.text))]

  return observedEffectLabels(name, callee.text, initializer.arguments[0])
}

function observedEffectLabels(name: ts.Identifier, callee: string, effect?: ts.Expression): ts.Statement[] {
  if (callee !== 'atomEffect' || !effect || !ts.isIdentifier(effect)) return []
  const effectName = ts.factory.createPropertyAccessExpression(effect, 'name')
  return [setLabel(name, ts.factory.createLogicalOr(effectName, ts.factory.createStringLiteral(name.text)))]
}

function partialUpdateLabels(name: ts.BindingName): ts.Statement[] {
  if (!ts.isObjectBindingPattern(name)) return []
  return name.elements.flatMap((binding) => {
    const field = binding.propertyName ?? binding.name
    const isAtom = ts.isIdentifier(field) && (field.text === 'atom' || field.text === 'updateAtom')
    return !binding.dotDotDotToken && isAtom && ts.isIdentifier(binding.name) ? [setLabel(binding.name)] : []
  })
}

function setLabel(name: ts.Identifier, value: ts.Expression = ts.factory.createStringLiteral(name.text)): ts.Statement {
  const { factory } = ts
  return factory.createExpressionStatement(
    factory.createAssignment(factory.createPropertyAccessExpression(name, 'debugLabel'), value),
  )
}
