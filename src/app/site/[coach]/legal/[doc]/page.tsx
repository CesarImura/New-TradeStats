import { Suspense } from "react"
import { LegalPage } from "@/components/public/account-pages"

export default function Page({ params }: PageProps<"/site/[coach]/legal/[doc]">) {
  return (
    <Suspense>
      <Doc params={params} />
    </Suspense>
  )
}

/** The address is read inside the boundary, so moving between the legal pages doesn't wait on it. */
async function Doc({ params }: Pick<PageProps<"/site/[coach]/legal/[doc]">, "params">) {
  const { doc } = await params
  return <LegalPage doc={doc} />
}
