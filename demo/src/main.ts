import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
import { applyAppearance } from './theme'

applyAppearance()

createApp(App).mount('#app')
