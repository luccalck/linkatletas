import {
  PRIVACY_POLICY_DOCUMENT,
  TERMS_OF_SERVICE_DOCUMENT,
  type LegalDocument,
} from '../../../shared/legal'
import { Body, Heading, Panel } from './ui'

function DocumentSections({ document }: { document: LegalDocument }) {
  return (
    <Panel>
      <Heading small>
        {document.title} · {document.version}
      </Heading>
      <Body muted>{document.summary}</Body>
      {document.sections.map((section) => (
        <Panel key={section.id}>
          <Heading small>{section.title}</Heading>
          {section.paragraphs.map((paragraph, index) => (
            <Body key={`${section.id}-p-${index}`}>{paragraph}</Body>
          ))}
          {section.items?.map((item, index) => (
            <Body key={`${section.id}-i-${index}`} muted>
              • {item}
            </Body>
          ))}
        </Panel>
      ))}
    </Panel>
  )
}

export function LegalDocumentsViewer() {
  return (
    <>
      <DocumentSections document={PRIVACY_POLICY_DOCUMENT} />
      <DocumentSections document={TERMS_OF_SERVICE_DOCUMENT} />
    </>
  )
}
