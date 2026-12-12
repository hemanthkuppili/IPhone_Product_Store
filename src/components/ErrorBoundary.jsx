import { Component } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="page wrap empty" role="alert">
          <AlertTriangle size={44} className="error" />
          <h1>Something went wrong</h1>
          <p className="muted">{this.state.message}</p>
          <button
            className="btn"
            onClick={() => {
              this.setState({ hasError: false, message: '' })
              window.location.hash = '#/'
              window.location.reload()
            }}
          >
            <RefreshCw size={16} /> Reload store
          </button>
        </main>
      )
    }
    return this.props.children
  }
}
