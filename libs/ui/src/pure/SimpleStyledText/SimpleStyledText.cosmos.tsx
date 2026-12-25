import { SimpleStyledText } from './SimpleStyledText.styled'

const SimpleStyledTextFixtures = {
  'SimpleStyledText paragraph': (
    <SimpleStyledText>
      <p>A single paragraph of text with consistent spacing.</p>
    </SimpleStyledText>
  ),
  'SimpleStyledText multiple paragraphs': (
    <SimpleStyledText>
      <p>First paragraph.</p>
      <p>Second paragraph with more content to show spacing between blocks.</p>
    </SimpleStyledText>
  ),
  'SimpleStyledText wide spacing': (
    <SimpleStyledText $spacing="wide">
      <p>First paragraph.</p>
      <p>Second paragraph with the wider gap between blocks.</p>
    </SimpleStyledText>
  ),
  'SimpleStyledText with a link': (
    <SimpleStyledText>
      <p>
        Receiver: <a href="https://explorer.cow.fi">0x4675...a263 ↗</a>
      </p>
    </SimpleStyledText>
  ),
}

export default SimpleStyledTextFixtures
