import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** app: whole screen; page: only the content area, navigation stays usable. */
  scope?: 'app' | 'page';
  /** The boundary resets when this changes (for example on navigation). */
  resetKey?: string;
}

interface State {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Name and component stack only: never log claim or medical content.
    console.error('App boundary', error.name, info.componentStack);
  }

  componentDidUpdate(previous: Props) {
    if (this.state.hasError && previous.resetKey !== this.props.resetKey) this.setState({ hasError: false });
  }

  private retry = () => this.setState({ hasError: false });

  render() {
    if (!this.state.hasError) return this.props.children;
    const Wrapper = this.props.scope === 'page' ? 'div' : 'main';
    return (
      <Wrapper className="fatal-state" role="alert" style={this.props.scope === 'page' ? { minHeight: '60dvh' } : undefined}>
        <h1>畫面發生問題</h1>
        <p className="muted">請重新嘗試；若持續發生，請回到首頁。</p>
        <button type="button" className="btn btn--primary" onClick={this.retry}>
          重新嘗試
        </button>
      </Wrapper>
    );
  }
}
