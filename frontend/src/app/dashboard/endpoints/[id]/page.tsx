import PageHeader from '@/components/PageHeader';
import EndpointForm from '@/components/EndpointForm';

export default async function EditEndpoint({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div>
      <PageHeader title={`Endpoint #${id}`} description="Edit endpoint configuration." />
      <EndpointForm mode="edit" id={id} />
    </div>
  );
}
