import { Component, type ReactNode } from 'react';
import { isChunkLoadError } from '../lib/staleBuild';

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Keeps one broken program from taking down the whole desktop: without this, an
 * error while rendering a window unmounts the app and leaves a bare blue page.
 */
export class WindowErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error(`[${this.props.title}]`, error);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (isChunkLoadError(error)) {
      return (
        <div className="app-error">
          <p>
            <b>A new version of this site is available.</b>
          </p>
          <p>Refresh the page to view {this.props.title}. Your open windows will still be here.</p>
          <div className="app-error-buttons">
            <button onClick={() => window.location.reload()}>Refresh</button>
            <button onClick={this.props.onClose}>Close</button>
          </div>
        </div>
      );
    }
    return (
      <div className="app-error">
        <p>
          <b>{this.props.title} has encountered a problem and needs to close.</b>
        </p>
        <p>We are sorry for the inconvenience. Your other windows are fine.</p>
        <div className="app-error-buttons">
          <button onClick={this.props.onClose}>Close</button>
        </div>
      </div>
    );
  }
}
