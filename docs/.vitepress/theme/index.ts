import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { h } from 'vue'
import './custom.css'

import CopyBox from './components/CopyBox.vue'
import QuickLinks from './components/QuickLinks.vue'
import CostCalculator from './components/CostCalculator.vue'
import ErrorLookup from './components/ErrorLookup.vue'
import ImageLightbox from './components/ImageLightbox.vue'
import MaintenanceNotice from './components/MaintenanceNotice.vue'
import StepFigure from './components/StepFigure.vue'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => h(MaintenanceNotice),
      'home-hero-after': () => h(QuickLinks),
      'layout-bottom': () => h(ImageLightbox),
    })
  },
  enhanceApp({ app }) {
    app.component('CopyBox', CopyBox)
    app.component('QuickLinks', QuickLinks)
    app.component('CostCalculator', CostCalculator)
    app.component('ErrorLookup', ErrorLookup)
    app.component('StepFigure', StepFigure)
  },
} satisfies Theme
