import DefaultTheme from 'vitepress/theme'
import { theme, useTheme } from 'vitepress-openapi/client'
import 'vitepress-openapi/dist/style.css'

export default {
  extends: DefaultTheme,
  enhanceApp(context) {
    useTheme({
      spec: { defaultTag: 'Методы API' },
      operation: { hiddenSlots: ['playground', 'code-samples'] },
    })
    return theme.enhanceApp(context)
  },
}
