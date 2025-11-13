# Hướng dẫn sử dụng CSS Variables

## Tổng quan

File `variables.css` chứa toàn bộ CSS variables được sử dụng trong dự án Import Chinese Goods. Các biến này giúp:

- Đảm bảo tính nhất quán về màu sắc, khoảng cách, typography trong toàn bộ dự án
- Dễ dàng thay đổi theme colors cho cả 2 site (Admin và Customer)
- Giảm code duplication
- Dễ dàng maintain và scale dự án

## Theme Colors

### Customer Theme (Khách hàng)

**Màu chủ đạo: Purple/Violet** - Tươi sáng, thân thiện, hiện đại

```css
/* Primary Colors */
--customer-primary: #667eea
--customer-primary-light: #7c8ff0
--customer-primary-lighter: #a3b3f5
--customer-primary-dark: #5568d3
--customer-primary-darker: #4452b8

/* Secondary Colors */
--customer-secondary: #764ba2
--customer-secondary-light: #8b5fb8
--customer-secondary-lighter: #a077c9
--customer-secondary-dark: #613d87
--customer-secondary-darker: #4d306d

/* Gradients */
--customer-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%)
--customer-gradient-hover: linear-gradient(135deg, #7c8ff0 0%, #8b5fb8 100%)
--customer-gradient-light: linear-gradient(135deg, #a3b3f5 0%, #a077c9 100%)
```

**Sử dụng:**

```jsx
// Inline style
<div style={{ background: 'var(--customer-gradient)' }}>...</div>

// CSS class
.customer-page {
  background: var(--customer-gradient);
}

// Button with customer primary color
<Button style={{ backgroundColor: 'var(--customer-primary)' }}>Click me</Button>
```

### Admin Theme (Nhân viên)

**Màu chủ đạo: Pink/Red** - Năng động, quyền lực, chuyên nghiệp

```css
/* Primary Colors */
--admin-primary: #f093fb
--admin-primary-light: #f4a7fc
--admin-primary-lighter: #f7bbfd
--admin-primary-dark: #e07ff9
--admin-primary-darker: #d06bf8

/* Secondary Colors */
--admin-secondary: #f5576c
--admin-secondary-light: #f76d7e
--admin-secondary-lighter: #f98390
--admin-secondary-dark: #f3415a
--admin-secondary-darker: #f02b48

/* Gradients */
--admin-gradient: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)
--admin-gradient-hover: linear-gradient(135deg, #f4a7fc 0%, #f76d7e 100%)
--admin-gradient-light: linear-gradient(135deg, #f7bbfd 0%, #f98390 100%)
```

**Sử dụng:**

```jsx
// Inline style
<div style={{ background: 'var(--admin-gradient)' }}>...</div>

// CSS class
.admin-page {
  background: var(--admin-gradient);
}

// Button with admin primary color
<Button style={{ backgroundColor: 'var(--admin-primary)' }}>Click me</Button>
```

## Common Colors

### Neutral Colors (Màu trung tính)

```css
--color-white: #ffffff
--color-black: #000000

--color-gray-50: #fafafa    /* Lightest gray */
--color-gray-100: #f5f5f5
--color-gray-200: #eeeeee
--color-gray-300: #e0e0e0
--color-gray-400: #bdbdbd
--color-gray-500: #9e9e9e   /* Medium gray */
--color-gray-600: #757575
--color-gray-700: #616161
--color-gray-800: #424242
--color-gray-900: #212121   /* Darkest gray */
```

**Sử dụng:**

```css
/* Background colors */
.card {
  background: var(--color-gray-50);
  border: 1px solid var(--color-gray-300);
}

/* Text colors */
.text-secondary {
  color: var(--color-gray-600);
}
```

### Status Colors (Màu trạng thái)

```css
/* Success - Green */
--color-success: #52c41a
--color-success-light: #73d13d
--color-success-dark: #389e0d
--color-success-bg: #f6ffed
--color-success-border: #b7eb8f

/* Warning - Yellow/Orange */
--color-warning: #faad14
--color-warning-light: #ffc53d
--color-warning-dark: #d48806
--color-warning-bg: #fffbe6
--color-warning-border: #ffe58f

/* Error - Red */
--color-error: #ff4d4f
--color-error-light: #ff7875
--color-error-dark: #cf1322
--color-error-bg: #fff1f0
--color-error-border: #ffccc7

/* Info - Blue */
--color-info: #1890ff
--color-info-light: #40a9ff
--color-info-dark: #096dd9
--color-info-bg: #e6f7ff
--color-info-border: #91d5ff
```

**Sử dụng:**

```jsx
// Success notification
<Alert
  type="success"
  style={{
    backgroundColor: 'var(--color-success-bg)',
    border: '1px solid var(--color-success-border)'
  }}
/>

// Error text
<Text style={{ color: 'var(--color-error)' }}>Error message</Text>

// Warning badge
<Badge
  count={5}
  style={{ backgroundColor: 'var(--color-warning)' }}
/>
```

### Text Colors

```css
--color-text-primary: rgba(0, 0, 0, 0.85)      /* Main text */
--color-text-secondary: rgba(0, 0, 0, 0.65)    /* Secondary text */
--color-text-tertiary: rgba(0, 0, 0, 0.45)     /* Placeholder text */
--color-text-disabled: rgba(0, 0, 0, 0.25)     /* Disabled text */
```

**Sử dụng:**

```css
/* Title */
h1, h2, h3 {
  color: var(--color-text-primary);
}

/* Description */
.description {
  color: var(--color-text-secondary);
}

/* Placeholder */
input::placeholder {
  color: var(--color-text-tertiary);
}
```

### Border & Background Colors

```css
--color-border: #d9d9d9
--color-border-light: #f0f0f0
--color-border-dark: #bfbfbf

--color-background: #ffffff
--color-background-light: #fafafa
--color-background-dark: #f5f5f5

--color-overlay: rgba(0, 0, 0, 0.45)
```

## Typography

### Font Family

```css
--font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, ...
--font-family-mono: 'SFMono-Regular', Consolas, 'Liberation Mono', ...
```

### Font Size

```css
--font-size-xs: 12px
--font-size-sm: 14px
--font-size-base: 16px    /* Default */
--font-size-lg: 18px
--font-size-xl: 20px
--font-size-2xl: 24px
--font-size-3xl: 30px
--font-size-4xl: 38px
```

### Font Weight

```css
--font-weight-light: 300
--font-weight-normal: 400
--font-weight-medium: 500
--font-weight-semibold: 600
--font-weight-bold: 700
```

### Line Height

```css
--line-height-tight: 1.2
--line-height-base: 1.5
--line-height-relaxed: 1.75
--line-height-loose: 2
```

**Sử dụng:**

```css
/* Heading */
h1 {
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-tight);
}

/* Body text */
body {
  font-family: var(--font-family-base);
  font-size: var(--font-size-base);
  line-height: var(--line-height-base);
}

/* Small text */
.small-text {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-normal);
}
```

## Spacing

```css
--spacing-xs: 4px
--spacing-sm: 8px
--spacing-md: 12px
--spacing-base: 16px    /* Default */
--spacing-lg: 20px
--spacing-xl: 24px
--spacing-2xl: 32px
--spacing-3xl: 40px
--spacing-4xl: 48px
--spacing-5xl: 64px
```

**Sử dụng:**

```css
/* Padding */
.card {
  padding: var(--spacing-xl);
}

/* Margin */
.section {
  margin-bottom: var(--spacing-3xl);
}

/* Gap */
.flex-container {
  display: flex;
  gap: var(--spacing-base);
}
```

## Shadows

```css
--shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.05)
--shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08)
--shadow-base: 0 2px 4px rgba(0, 0, 0, 0.1)
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.12)
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.15)
--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.2)
--shadow-2xl: 0 25px 50px rgba(0, 0, 0, 0.25)

/* Specialized shadows */
--shadow-card: 0 2px 8px rgba(0, 0, 0, 0.1)
--shadow-card-hover: 0 4px 12px rgba(0, 0, 0, 0.15)
--shadow-auth-card: 0 10px 40px rgba(0, 0, 0, 0.2)
```

**Sử dụng:**

```css
/* Card */
.card {
  box-shadow: var(--shadow-card);
}

.card:hover {
  box-shadow: var(--shadow-card-hover);
}

/* Modal */
.modal {
  box-shadow: var(--shadow-xl);
}
```

## Border Radius

```css
--radius-xs: 2px
--radius-sm: 4px
--radius-base: 6px
--radius-md: 8px
--radius-lg: 12px
--radius-xl: 16px
--radius-2xl: 20px
--radius-round: 50%       /* For circles */
--radius-full: 9999px     /* For pills */
```

**Sử dụng:**

```css
/* Card */
.card {
  border-radius: var(--radius-lg);
}

/* Button */
.button {
  border-radius: var(--radius-md);
}

/* Avatar */
.avatar {
  border-radius: var(--radius-round);
}

/* Pill button */
.pill-button {
  border-radius: var(--radius-full);
}
```

## Transitions

```css
/* Duration */
--transition-fast: 150ms
--transition-base: 200ms
--transition-slow: 300ms
--transition-slower: 500ms

/* Timing functions */
--transition-ease: cubic-bezier(0.4, 0, 0.2, 1)
--transition-ease-in: cubic-bezier(0.4, 0, 1, 1)
--transition-ease-out: cubic-bezier(0, 0, 0.2, 1)
--transition-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1)

/* Combined transitions */
--transition-all: all var(--transition-base) var(--transition-ease)
--transition-color: color var(--transition-base) var(--transition-ease)
--transition-background: background-color var(--transition-base) var(--transition-ease)
--transition-border: border-color var(--transition-base) var(--transition-ease)
--transition-transform: transform var(--transition-base) var(--transition-ease)
--transition-opacity: opacity var(--transition-base) var(--transition-ease)
```

**Sử dụng:**

```css
/* Hover effect */
.button {
  transition: var(--transition-all);
}

.button:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

/* Color transition only */
.link {
  transition: var(--transition-color);
}

.link:hover {
  color: var(--customer-primary);
}
```

## Z-Index

```css
--z-index-dropdown: 1000
--z-index-sticky: 1020
--z-index-fixed: 1030
--z-index-modal-backdrop: 1040
--z-index-modal: 1050
--z-index-popover: 1060
--z-index-tooltip: 1070
```

**Sử dụng:**

```css
/* Header */
.header {
  position: fixed;
  z-index: var(--z-index-fixed);
}

/* Modal */
.modal {
  z-index: var(--z-index-modal);
}

/* Tooltip */
.tooltip {
  z-index: var(--z-index-tooltip);
}
```

## Layout

```css
/* Heights */
--header-height: 64px
--footer-height: 70px
--sidebar-width: 200px
--sidebar-collapsed-width: 80px

/* Container widths */
--container-sm: 540px
--container-md: 720px
--container-lg: 960px
--container-xl: 1140px
--container-2xl: 1320px
```

## Form Elements

```css
/* Input heights */
--input-height-sm: 32px
--input-height-base: 40px
--input-height-lg: 48px

/* Input padding */
--input-padding-horizontal: 12px
--input-padding-vertical: 8px

/* Button heights */
--button-height-sm: 32px
--button-height-base: 40px
--button-height-lg: 48px
```

## Utility Classes

### Text Colors

```css
.text-customer-primary { color: var(--customer-primary); }
.text-customer-secondary { color: var(--customer-secondary); }
.text-admin-primary { color: var(--admin-primary); }
.text-admin-secondary { color: var(--admin-secondary); }
```

**Sử dụng:**

```jsx
<h1 className="text-customer-primary">Welcome</h1>
<h1 className="text-admin-primary">Admin Dashboard</h1>
```

### Background Colors

```css
.bg-customer-primary { background-color: var(--customer-primary); }
.bg-customer-secondary { background-color: var(--customer-secondary); }
.bg-admin-primary { background-color: var(--admin-primary); }
.bg-admin-secondary { background-color: var(--admin-secondary); }
```

**Sử dụng:**

```jsx
<div className="bg-customer-primary">Customer section</div>
<div className="bg-admin-primary">Admin section</div>
```

### Gradient Backgrounds

```css
.bg-customer-gradient { background: var(--customer-gradient); }
.bg-admin-gradient { background: var(--admin-gradient); }
```

**Sử dụng:**

```jsx
<div className="bg-customer-gradient">Customer hero</div>
<div className="bg-admin-gradient">Admin hero</div>
```

### Status Colors

```css
.text-success { color: var(--color-success); }
.text-warning { color: var(--color-warning); }
.text-error { color: var(--color-error); }
.text-info { color: var(--color-info); }

.bg-success { background-color: var(--color-success-bg); }
.bg-warning { background-color: var(--color-warning-bg); }
.bg-error { background-color: var(--color-error-bg); }
.bg-info { background-color: var(--color-info-bg); }
```

## Best Practices

### 1. Sử dụng CSS Variables thay vì hardcode

❌ **Không nên:**

```jsx
<div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
```

✅ **Nên:**

```jsx
<div style={{ background: 'var(--customer-gradient)' }}>
```

### 2. Sử dụng semantic colors

❌ **Không nên:**

```jsx
<Alert style={{ backgroundColor: '#52c41a' }}>Success!</Alert>
```

✅ **Nên:**

```jsx
<Alert style={{ backgroundColor: 'var(--color-success)' }}>Success!</Alert>
```

### 3. Sử dụng spacing variables

❌ **Không nên:**

```css
.card {
  padding: 24px;
  margin-bottom: 32px;
}
```

✅ **Nên:**

```css
.card {
  padding: var(--spacing-xl);
  margin-bottom: var(--spacing-2xl);
}
```

### 4. Phân biệt rõ theme

Luôn sử dụng đúng theme colors cho từng phần của ứng dụng:

- **Customer pages:** Sử dụng `--customer-*` variables
- **Admin pages:** Sử dụng `--admin-*` variables
- **Common elements:** Sử dụng `--color-*` variables

### 5. Maintain consistency

Khi thêm màu mới, luôn thêm các variant (light, lighter, dark, darker) để đảm bảo tính nhất quán.

## Thay đổi Theme Colors

Nếu cần thay đổi màu chủ đạo của dự án, chỉ cần thay đổi trong file `variables.css`:

```css
/* Thay đổi customer theme từ purple sang blue */
:root {
  --customer-primary: #1890ff;
  --customer-secondary: #096dd9;
  --customer-gradient: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  /* ... các variant khác */
}
```

Tất cả các component sử dụng variables sẽ tự động cập nhật màu mới!

## Responsive Design

Lưu ý: CSS variables **không thể** được sử dụng trực tiếp trong media queries. Sử dụng như sau:

```css
/* Breakpoint values are documented in variables.css */
/* --breakpoint-md: 768px */

/* Use the values directly in media queries */
@media (min-width: 768px) {
  .container {
    max-width: var(--container-md);
  }
}
```
