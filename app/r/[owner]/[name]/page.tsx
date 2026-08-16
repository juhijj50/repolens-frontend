import { RepoWorkspace } from "@/components/repo-workspace";

interface Props {
  params: { owner: string; name: string };
}

export default function RepoPage({ params }: Props) {
  return <RepoWorkspace owner={params.owner} name={params.name} />;
}

export async function generateMetadata({ params }: Props) {
  return {
    title: `${params.owner}/${params.name} · repolens`,
  };
}
