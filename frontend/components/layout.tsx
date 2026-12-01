type Props = {
  preview?: boolean
  children: React.ReactNode
}

// Minimal wrapper still used by /resume/[slug]. The app shell (components/shell) provides
// navigation, and _app renders <Meta />.
const Layout = ({ children }: Props) => {
  return <div className="min-h-screen">{children}</div>
}

export default Layout
