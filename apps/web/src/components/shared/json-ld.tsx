interface JsonLdProps {
  code: string;
  id?: string;
}

export function JsonLd({ code, id }: JsonLdProps) {
  return <script type="application/ld+json" id={id} dangerouslySetInnerHTML={{ __html: code }} />;
}
