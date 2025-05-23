export const PageLayout = ({
  children,
  header,
}: {
  children: React.ReactNode
  header: React.ReactNode
}) => {
  return (
    <div className="bg-secondary text-secondary-foreground flex-1 flex flex-col">
      <header className=" min-h-30 px-6 flex items-center">{header}</header>
      <main className="text-foreground bg-background m-4 p-6 rounded-lg flex-1">{children}</main>
    </div>
  )
}
