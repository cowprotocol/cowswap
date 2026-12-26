import { act, fireEvent, render, screen } from '@testing-library/react'

import { SearchBar } from '.'

import { searchArticlesAction } from '../../app/actions'

jest.mock('../../app/actions', () => ({ searchArticlesAction: jest.fn() }))
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }))
jest.mock('react-inlinesvg', () => () => null)
jest.mock('@cowprotocol/ui', () => ({ Media: { SmallAndUp: () => '' } }))
jest.mock('@/util/textHighlighting', () => ({ highlightQuery: (text: string) => text }))
// Styled components are replaced with plain elements, as this Jest config does not compile them
jest.mock('./styled', () => {
  const element = (Tag: string) =>
    function Element({ isSelected: _, ...props }: Record<string, unknown>) {
      return <Tag {...props} />
    }

  return {
    CloseIcon: element('span'),
    ErrorMessage: element('div'),
    Input: element('input'),
    InputContainer: element('div'),
    LoadingIndicator: element('div'),
    ResultDescription: element('div'),
    ResultItem: ({ as, isSelected: _, ...props }: Record<string, unknown>) =>
      as === 'button' ? <button {...props} /> : <a {...props} />,
    ResultTitle: element('div'),
    SearchBarContainer: element('div'),
    SearchIcon: element('div'),
    SearchResults: element('div'),
    SearchResultsInfo: element('div'),
    SearchResultsInner: element('div'),
  }
})
jest.mock('@cowprotocol/common-hooks', () => ({
  useDebounce: <T,>(value: T) => value,
  useMediaQuery: () => true,
  useOnClickOutside: () => undefined,
}))

const searchMock = jest.mocked(searchArticlesAction)

type SearchResponse = Awaited<ReturnType<typeof searchArticlesAction>>

function deferSearch(): (value: SearchResponse) => Promise<void> {
  let resolve: (value: SearchResponse) => void = () => undefined
  searchMock.mockReturnValueOnce(new Promise((r) => (resolve = r)))

  return (value) => act(async () => resolve(value))
}

function response(title: string, pageCount = 1): SearchResponse {
  return {
    success: true,
    data: { data: [{ id: title, attributes: { title, slug: title } }], meta: { pagination: { total: 1, pageCount } } },
  } as unknown as SearchResponse
}

async function search(query: string): Promise<HTMLElement> {
  const input = screen.getByRole('combobox')

  await act(async () => {
    input.focus()
    fireEvent.change(input, { target: { value: query } })
  })

  return input
}

describe('SearchBar', () => {
  afterEach(() => {
    jest.resetAllMocks()
  })

  it('leaves Tab to the browser and closes the results when focus leaves', async () => {
    searchMock.mockResolvedValue(response('swap'))
    render(
      <>
        <SearchBar />
        <button>outside</button>
      </>,
    )
    const input = await search('swap')

    expect(screen.queryByRole('listbox')).not.toBeNull()
    expect(fireEvent.keyDown(input, { key: 'Tab' })).toBe(true)
    expect(fireEvent.keyDown(input, { key: 'Tab', shiftKey: true })).toBe(true)

    act(() => screen.getByText('outside').focus())

    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('ignores a response that arrives after the query is cleared', async () => {
    const respond = deferSearch()
    render(<SearchBar />)

    await search('swap')
    await search('')
    await respond(response('swap'))

    expect(screen.queryByRole('option')).toBeNull()
  })

  it('ignores a "load more" response that arrives after the query is cleared', async () => {
    searchMock.mockResolvedValueOnce(response('first', 2))
    render(<SearchBar />)
    await search('swap')

    const respond = deferSearch()
    fireEvent.click(screen.getByText('Load more results'))
    await search('')
    await respond(response('second', 2))

    expect(screen.queryByRole('option')).toBeNull()
  })
})
