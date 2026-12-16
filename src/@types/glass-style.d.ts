import 'react'

// React 18 renders these tags inline. React 19 uses these attributes to deduplicate styles.
declare module 'react' {
  interface StyleHTMLAttributes<T> extends HTMLAttributes<T> {
    href?: string
    precedence?: string
  }
}
