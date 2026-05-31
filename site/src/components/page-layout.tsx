export const PageLayout = ({
  children,
  header,
}: {
  children: React.ReactNode
  header: React.ReactNode
}) => {
  return (
    <div className="flex-1 flex flex-col">
      <header className="py-6 px-6 flex items-center border-b border-border">{header}</header>
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}
