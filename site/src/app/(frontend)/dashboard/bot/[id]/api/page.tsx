
const BotAPIDashboardPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  
  const { id } = await params;

  return (
    <div>
      <h1>Bot Dashboard</h1>
      <p>Payload ID: {id}</p>
      <div>
        <p>This is where it gives you connection details</p>
      </div>
    </div>
  );
};

export default BotAPIDashboardPage;