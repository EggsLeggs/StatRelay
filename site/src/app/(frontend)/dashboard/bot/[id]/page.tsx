import { Button } from "@/app/(frontend)/_components/ui/button";
import { Card, CardContent } from "@/app/(frontend)/_components/ui/card";

const BotDashboardPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  
  const { id } = await params;

  return (
    <div>
      <Card>
        <CardContent className="py-2 px-8 space-y-2">
          <p className="text-lg">Add some more connections</p>
          <Button variant="secondary">Add New Connection</Button>
        </CardContent>
      </Card>
      <div>
        <p>Get Configuration Details</p>
      </div>
    </div>
  );
};

export default BotDashboardPage;