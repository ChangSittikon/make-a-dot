import { redirect } from 'next/navigation';

export default function ExploreRedirectPage() {
  redirect('/board?tab=PROJECT');
}
