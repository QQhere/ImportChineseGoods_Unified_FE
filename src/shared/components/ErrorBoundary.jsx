import React from 'react';
import { Result, Button } from 'antd';

/**
 * Error Boundary Component
 * Catches JavaScript errors anywhere in the child component tree
 * Logs errors and displays fallback UI
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  /**
   * Update state when an error is caught
   */
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  /**
   * Log error details
   */
  componentDidCatch(error, errorInfo) {
    // Log error to console in development
    if (import.meta.env.DEV) {
      console.error('Error caught by ErrorBoundary:', error, errorInfo);
    }

    this.setState({
      error,
      errorInfo,
    });

    // TODO: Send error to error tracking service
    // Example: Sentry, LogRocket, etc.
    // errorTracker.captureException(error, {
    //   errorInfo,
    //   context: 'ErrorBoundary',
    // });
  }

  /**
   * Reset error state and redirect to home
   */
  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });

    // Redirect to home page
    window.location.href = '/';
  };

  /**
   * Reload the page
   */
  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const { error, errorInfo } = this.state;
      const isDevelopment = import.meta.env.DEV;

      return (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            padding: '20px',
          }}
        >
          <Result
            status="error"
            title="Đã xảy ra lỗi"
            subTitle="Xin lỗi, đã có lỗi xảy ra trong quá trình xử lý. Vui lòng thử lại hoặc quay về trang chủ."
            extra={[
              <Button type="primary" key="home" onClick={this.handleReset}>
                Về trang chủ
              </Button>,
              <Button key="reload" onClick={this.handleReload}>
                Tải lại trang
              </Button>,
            ]}
          >
            {isDevelopment && error && (
              <div
                style={{
                  textAlign: 'left',
                  maxWidth: '800px',
                  margin: '20px auto',
                }}
              >
                <details style={{ whiteSpace: 'pre-wrap' }}>
                  <summary
                    style={{
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      marginBottom: '10px',
                    }}
                  >
                    Chi tiết lỗi (Development only)
                  </summary>
                  <div
                    style={{
                      background: '#f5f5f5',
                      padding: '15px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                    }}
                  >
                    <div style={{ marginBottom: '10px' }}>
                      <strong>Error:</strong>
                      <br />
                      {error.toString()}
                    </div>
                    {errorInfo && errorInfo.componentStack && (
                      <div>
                        <strong>Component Stack:</strong>
                        <pre style={{ margin: '5px 0', whiteSpace: 'pre-wrap' }}>
                          {errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              </div>
            )}
          </Result>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
