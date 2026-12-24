declare module '*.woff2'

interface Window {
  cowSwapWidgetParams?: Partial<import('@cowprotocol/widget-lib').CowSwapWidgetParams>
}

declare module 'widget-react-v3.3.10' {
  import type { ComponentType } from 'react'

  import type { CowSwapWidgetProps } from '@cowprotocol/widget-lib'

  export const CowSwapWidget: ComponentType<CowSwapWidgetProps>
}

declare module 'widget-react-v2.0.2' {
  import type { ComponentType } from 'react'

  import type { CowSwapWidgetProps } from '@cowprotocol/widget-lib'

  export const CowSwapWidget: ComponentType<CowSwapWidgetProps>
}

declare module 'widget-react-v1.3.5' {
  import type { ComponentType } from 'react'

  import type { CowSwapWidgetProps } from '@cowprotocol/widget-lib'

  export const CowSwapWidget: ComponentType<CowSwapWidgetProps>
}

declare module 'widget-react-v0.13.0' {
  import type { ComponentType } from 'react'

  import type { CowSwapWidgetProps } from '@cowprotocol/widget-lib'

  export const CowSwapWidget: ComponentType<CowSwapWidgetProps>
}
