import PageHeader from '@/components/PageHeader';
import EndpointForm from '@/components/EndpointForm';

export default function NewEndpoint() {
  return (
    <div>
      <PageHeader title="New endpoint" description="Create a new API endpoint configuration." />
      <EndpointForm mode="create" />
    </div>
  );
}
