/**
 * Sthitih Canvas Export Utilities
 * Generates formatted 7-slide PowerPoint presentation (.pptx) and structured Word document (.doc)
 */

import { ProblemEnquiryCanvasData } from '@/components/ProblemEnquiryCanvas';

export interface CanvasExportMeta {
  teamName?: string;
  inviteCode?: string;
  mentorName?: string;
  problemTitle?: string;
  psId?: string;
}

// CRC32 table for pure-JS ZIP archive creation
const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC32_TABLE[i] = c;
}

function calculateCRC32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function escapeXml(str: string | undefined | null): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Creates an uncompressed (Store) ZIP archive in pure TypeScript.
 * 100% compliant with PKZIP and OpenXML specifications.
 */
function createZipArchive(files: { path: string; data: string }[]): Blob {
  const encoder = new TextEncoder();
  const fileEntries: {
    pathBytes: Uint8Array;
    dataBytes: Uint8Array;
    crc32: number;
    offset: number;
  }[] = [];

  const localParts: Uint8Array[] = [];
  let currentOffset = 0;

  // 1. Build Local File Entries
  for (const file of files) {
    const pathBytes = encoder.encode(file.path);
    const dataBytes = encoder.encode(file.data);
    const crc = calculateCRC32(dataBytes);

    const localHeader = new Uint8Array(30 + pathBytes.length);
    const view = new DataView(localHeader.buffer);

    view.setUint32(0, 0x04034b50, true); // Local file header signature
    view.setUint16(4, 10, true);         // Version needed (1.0)
    view.setUint16(6, 0, true);          // General purpose bit flag
    view.setUint16(8, 0, true);          // Compression method (0 = store)
    view.setUint16(10, 0, true);         // Last mod time
    view.setUint16(12, 0, true);         // Last mod date
    view.setUint32(14, crc, true);       // CRC-32
    view.setUint32(18, dataBytes.length, true); // Compressed size
    view.setUint32(22, dataBytes.length, true); // Uncompressed size
    view.setUint16(26, pathBytes.length, true); // File name length
    view.setUint16(28, 0, true);         // Extra field length
    localHeader.set(pathBytes, 30);

    fileEntries.push({
      pathBytes,
      dataBytes,
      crc32: crc,
      offset: currentOffset,
    });

    localParts.push(localHeader);
    localParts.push(dataBytes);
    currentOffset += localHeader.length + dataBytes.length;
  }

  // 2. Build Central Directory
  const cdOffset = currentOffset;
  const cdParts: Uint8Array[] = [];
  let cdSize = 0;

  for (const entry of fileEntries) {
    const cdHeader = new Uint8Array(46 + entry.pathBytes.length);
    const view = new DataView(cdHeader.buffer);

    view.setUint32(0, 0x02014b50, true); // Central directory header signature
    view.setUint16(4, 20, true);         // Version made by
    view.setUint16(6, 10, true);         // Version needed
    view.setUint16(8, 0, true);          // Flags
    view.setUint16(10, 0, true);         // Compression (0 = store)
    view.setUint16(12, 0, true);         // Time
    view.setUint16(14, 0, true);         // Date
    view.setUint32(16, entry.crc32, true); // CRC-32
    view.setUint32(20, entry.dataBytes.length, true); // Compressed size
    view.setUint32(24, entry.dataBytes.length, true); // Uncompressed size
    view.setUint16(28, entry.pathBytes.length, true); // Filename length
    view.setUint16(30, 0, true);         // Extra field length
    view.setUint16(32, 0, true);         // File comment length
    view.setUint16(34, 0, true);         // Disk number start
    view.setUint16(36, 0, true);         // Internal attributes
    view.setUint32(38, 0, true);         // External attributes
    view.setUint32(42, entry.offset, true); // Relative offset of local header
    cdHeader.set(entry.pathBytes, 46);

    cdParts.push(cdHeader);
    cdSize += cdHeader.length;
  }

  // 3. Build End of Central Directory (EOCD)
  const eocd = new Uint8Array(22);
  const eocdView = new DataView(eocd.buffer);
  eocdView.setUint32(0, 0x06054b50, true); // EOCD signature
  eocdView.setUint16(4, 0, true);          // Number of this disk
  eocdView.setUint16(6, 0, true);          // Disk with CD
  eocdView.setUint16(8, fileEntries.length, true);  // Number of entries on this disk
  eocdView.setUint16(10, fileEntries.length, true); // Total number of entries
  eocdView.setUint32(12, cdSize, true);    // Size of central directory
  eocdView.setUint32(16, cdOffset, true);  // Offset of CD
  eocdView.setUint16(20, 0, true);         // Comment length
  const rawParts: any[] = [];
  for (let i = 0; i < localParts.length; i++) {
    rawParts.push(localParts[i]);
  }
  for (let i = 0; i < cdParts.length; i++) {
    rawParts.push(cdParts[i]);
  }
  rawParts.push(eocd);

  return new (Blob as any)(rawParts, {
    type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  }) as Blob;
}

/**
 * Generates an OpenXML Slide XML with custom Sthitih emerald theme and formatted boxes
 */
function buildSlideXml(
  slideNumber: number,
  title: string,
  subtitle: string,
  cards: { heading?: string; text: string; bgHex: string; borderHex?: string }[],
  meta: CanvasExportMeta
): string {
  const metaLine = `${meta.teamName ? `Team: ${escapeXml(meta.teamName)}` : 'Sthitih Innovation'} | Slide ${slideNumber} of 7 • © All rights remain with svavas, author, Mr. Mohanakrishna Kalahasthi.`;

  // Layout cards dynamically (1 full card, 2 columns, or 4 quadrants)
  let cardsXml = '';
  if (cards.length === 1) {
    const card = cards[0];
    const textLines = (card.text || 'No data recorded yet.').split('\n');
    const paragraphs = textLines
      .map(
        (l) => `<a:p><a:pPr algn="l"><a:spcBef><a:spcPts val="400"/></a:spcBef></a:pPr><a:r><a:rPr lang="en-US" sz="1400" dirty="0"><a:solidFill><a:srgbClr val="1A202C"/></a:solidFill></a:rPr><a:t>${escapeXml(
          l
        )}</a:t></a:r></a:p>`
      )
      .join('');

    cardsXml = `
      <p:sp>
        <p:nvSpPr>
          <p:cNvPr id="10" name="CardBox"/>
          <p:cNvSpPr/>
          <p:nvPr/>
        </p:nvSpPr>
        <p:spPr>
          <a:xfrm>
            <a:off x="762000" y="1600000"/>
            <a:ext cx="10668000" cy="4600000"/>
          </a:xfrm>
          <a:prstGeom prst="roundRect">
            <a:avLst><a:gd name="adj" fmla="val 1200"/></a:avLst>
          </a:prstGeom>
          <a:solidFill><a:srgbClr val="${card.bgHex.replace('#', '')}"/></a:solidFill>
          <a:ln w="25400"><a:solidFill><a:srgbClr val="${(card.borderHex || '2D3748').replace('#', '')}"/></a:solidFill></a:ln>
        </p:spPr>
        <p:txBody>
          <a:bodyPr lIns="288000" tIns="288000" rIns="288000" bIns="288000"/>
          <a:lstStyle/>
          ${card.heading ? `<a:p><a:r><a:rPr lang="en-US" sz="1600" b="1"><a:solidFill><a:srgbClr val="1B4332"/></a:solidFill></a:rPr><a:t>${escapeXml(card.heading)}</a:t></a:r></a:p>` : ''}
          ${paragraphs}
        </p:txBody>
      </p:sp>
    `;
  } else if (cards.length === 2) {
    // 2 Column comparison
    cardsXml = cards
      .map((card, idx) => {
        const xOffset = idx === 0 ? 762000 : 6248000;
        const textLines = (card.text || 'No data recorded yet.').split('\n');
        const paragraphs = textLines
          .map(
            (l) => `<a:p><a:pPr algn="l"><a:spcBef><a:spcPts val="300"/></a:spcBef></a:pPr><a:r><a:rPr lang="en-US" sz="1300"><a:solidFill><a:srgbClr val="1A202C"/></a:solidFill></a:rPr><a:t>${escapeXml(
              l
            )}</a:t></a:r></a:p>`
          )
          .join('');

        return `
        <p:sp>
          <p:nvSpPr>
            <p:cNvPr id="${10 + idx}" name="ColBox${idx}"/>
            <p:cNvSpPr/>
            <p:nvPr/>
          </p:nvSpPr>
          <p:spPr>
            <a:xfrm>
              <a:off x="${xOffset}" y="1600000"/>
              <a:ext cx="5181600" cy="4600000"/>
            </a:xfrm>
            <a:prstGeom prst="roundRect">
              <a:avLst><a:gd name="adj" fmla="val 1200"/></a:avLst>
            </a:prstGeom>
            <a:solidFill><a:srgbClr val="${card.bgHex.replace('#', '')}"/></a:solidFill>
            <a:ln w="25400"><a:solidFill><a:srgbClr val="${(card.borderHex || '2D3748').replace('#', '')}"/></a:solidFill></a:ln>
          </p:spPr>
          <p:txBody>
            <a:bodyPr lIns="288000" tIns="288000" rIns="288000" bIns="288000"/>
            <a:lstStyle/>
            <a:p><a:r><a:rPr lang="en-US" sz="1600" b="1" u="sng"><a:solidFill><a:srgbClr val="1B4332"/></a:solidFill></a:rPr><a:t>${escapeXml(card.heading || '')}</a:t></a:r></a:p>
            ${paragraphs}
          </p:txBody>
        </p:sp>
      `;
      })
      .join('');
  } else if (cards.length === 4) {
    // 4 Quadrants (2x2 Grid)
    cardsXml = cards
      .map((card, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const xOffset = col === 0 ? 762000 : 6248000;
        const yOffset = row === 0 ? 1600000 : 3960000;
        const textLines = (card.text || 'No data recorded yet.').split('\n');
        const paragraphs = textLines
          .map(
            (l) => `<a:p><a:pPr algn="l"><a:spcBef><a:spcPts val="200"/></a:spcBef></a:pPr><a:r><a:rPr lang="en-US" sz="1200"><a:solidFill><a:srgbClr val="1A202C"/></a:solidFill></a:rPr><a:t>${escapeXml(
              l
            )}</a:t></a:r></a:p>`
          )
          .join('');

        return `
        <p:sp>
          <p:nvSpPr>
            <p:cNvPr id="${10 + idx}" name="QuadBox${idx}"/>
            <p:cNvSpPr/>
            <p:nvPr/>
          </p:nvSpPr>
          <p:spPr>
            <a:xfrm>
              <a:off x="${xOffset}" y="${yOffset}"/>
              <a:ext cx="5181600" cy="2240000"/>
            </a:xfrm>
            <a:prstGeom prst="roundRect">
              <a:avLst><a:gd name="adj" fmla="val 1200"/></a:avLst>
            </a:prstGeom>
            <a:solidFill><a:srgbClr val="${card.bgHex.replace('#', '')}"/></a:solidFill>
            <a:ln w="25400"><a:solidFill><a:srgbClr val="${(card.borderHex || '2D3748').replace('#', '')}"/></a:solidFill></a:ln>
          </p:spPr>
          <p:txBody>
            <a:bodyPr lIns="216000" tIns="216000" rIns="216000" bIns="216000"/>
            <a:lstStyle/>
            <a:p><a:r><a:rPr lang="en-US" sz="1400" b="1" u="sng"><a:solidFill><a:srgbClr val="1B4332"/></a:solidFill></a:rPr><a:t>${escapeXml(card.heading || '')}</a:t></a:r></a:p>
            ${paragraphs}
          </p:txBody>
        </p:sp>
      `;
      })
      .join('');
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
       xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
       xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr>
        <p:cNvPr id="1" name=""/>
        <p:cNvGrpSpPr/>
        <p:nvPr/>
      </p:nvGrpSpPr>
      <p:grpSpPr>
        <a:xfrm>
          <a:off x="0" y="0"/>
          <a:ext cx="12192000" cy="6858000"/>
        </a:xfrm>
      </p:grpSpPr>

      <!-- Background Canvas -->
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Bg"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="6858000"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
          <a:solidFill><a:srgbClr val="FAF8F5"/></a:solidFill>
        </p:spPr>
      </p:sp>

      <!-- Top Header Brand Stripe -->
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="BrandBar"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="80000"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
          <a:solidFill><a:srgbClr val="1B4332"/></a:solidFill>
        </p:spPr>
      </p:sp>

      <!-- Header Titles -->
      <p:sp>
        <p:nvSpPr><p:cNvPr id="4" name="HeaderTitles"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="762000" y="320000"/><a:ext cx="10668000" cy="1150000"/></a:xfrm>
        </p:spPr>
        <p:txBody>
          <a:bodyPr lIns="0" tIns="0" rIns="0" bIns="0"/>
          <a:lstStyle/>
          <a:p>
            <a:r>
              <a:rPr lang="en-US" sz="1000" b="1" cap="all">
                <a:solidFill><a:srgbClr val="8B6949"/></a:solidFill>
              </a:rPr>
              <a:t>STHITIH • PROBLEM ENQUIRY CANVAS  |  SLIDE ${slideNumber} OF 7</a:t>
            </a:r>
          </a:p>
          <a:p>
            <a:pPr><a:spcBef><a:spcPts val="200"/></a:spcBef></a:pPr>
            <a:r>
              <a:rPr lang="en-US" sz="2200" b="1">
                <a:solidFill><a:srgbClr val="1B4332"/></a:solidFill>
              </a:rPr>
              <a:t>${escapeXml(title)}</a:t>
            </a:r>
          </a:p>
          <a:p>
            <a:r>
              <a:rPr lang="en-US" sz="1100" i="1">
                <a:solidFill><a:srgbClr val="4A5568"/></a:solidFill>
              </a:rPr>
              <a:t>${escapeXml(subtitle)}</a:t>
            </a:r>
          </a:p>
        </p:txBody>
      </p:sp>

      <!-- Main Content Cards -->
      ${cardsXml}

      <!-- Bottom Watermark & Metadata -->
      <p:sp>
        <p:nvSpPr><p:cNvPr id="99" name="FooterBar"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="762000" y="6350000"/><a:ext cx="10668000" cy="350000"/></a:xfrm>
        </p:spPr>
        <p:txBody>
          <a:bodyPr lIns="0" tIns="0" rIns="0" bIns="0"/>
          <a:lstStyle/>
          <a:p>
            <a:pPr algn="ctr"/>
            <a:r>
              <a:rPr lang="en-US" sz="900" b="1">
                <a:solidFill><a:srgbClr val="718096"/></a:solidFill>
              </a:rPr>
              <a:t>${metaLine}</a:t>
            </a:r>
          </a:p>
        </p:txBody>
      </p:sp>

    </p:spTree>
  </p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;
}

/**
 * Exports the Problem Enquiry Canvas as a beautifully designed 7-slide PowerPoint presentation (.pptx)
 */
export function exportCanvasToPPTX(canvas: ProblemEnquiryCanvasData, meta: CanvasExportMeta = {}) {
  // 7 Defined Slides matching the 7 Canvas Boxes:
  // Slide 1: Problem Statement & Description (White / Light Gray)
  // Slide 2: Breakdown of Problem Areas (Green 4-quadrant: Scientific, Technical, Functional, Generic)
  // Slide 3: Fundamental Laws, Rules & Theory Linked (Gold 2-column: Science, Technology)
  // Slide 4: Related Frameworks / Math / Logic Models (Blue 2-column: Science, Technology)
  // Slide 5: Identify Similar Solutions & Comparable Products (Peach / Coral)
  // Slide 6: Map Resources & Support Requirements (Gray)
  // Slide 7: Proposed Solution & Impact (Vibrant Pink)

  const slidesXml = [
    buildSlideXml(
      1,
      'Problem Statement & Description',
      'Core challenge definition, domain constraints, and primary innovation objectives',
      [{ text: canvas.problemStatement, bgHex: 'F8F9FA', borderHex: '2D3748' }],
      meta
    ),
    buildSlideXml(
      2,
      'Breakdown of Problem Areas',
      'Multi-dimensional decomposition across Scientific, Technical, Functional, and Generic pillars',
      [
        { heading: 'Scientific', text: canvas.breakdown.scientific, bgHex: 'A9D08E', borderHex: '2D3748' },
        { heading: 'Technical', text: canvas.breakdown.technical, bgHex: 'A9D08E', borderHex: '2D3748' },
        { heading: 'Functional', text: canvas.breakdown.functional, bgHex: 'A9D08E', borderHex: '2D3748' },
        { heading: 'Generic', text: canvas.breakdown.generic, bgHex: 'A9D08E', borderHex: '2D3748' },
      ],
      meta
    ),
    buildSlideXml(
      3,
      'Fundamental Laws, Rules & Theory Linked',
      'Theoretical foundations, physical principles, algorithmic constraints, and theoretical models',
      [
        { heading: 'Science', text: canvas.fundamentalLaws.science, bgHex: 'FFE599', borderHex: '2D3748' },
        { heading: 'Technology', text: canvas.fundamentalLaws.technology, bgHex: 'FFE599', borderHex: '2D3748' },
      ],
      meta
    ),
    buildSlideXml(
      4,
      'Related Frameworks / Math / Logic Models Applicable',
      'Mathematical formulas, computational architectures, state machines, and system frameworks',
      [
        { heading: 'Science (Math & Formal)', text: canvas.relatedFrameworks.science, bgHex: 'BDD7EE', borderHex: '2D3748' },
        { heading: 'Technology (Logic & System)', text: canvas.relatedFrameworks.technology, bgHex: 'BDD7EE', borderHex: '2D3748' },
      ],
      meta
    ),
    buildSlideXml(
      5,
      'Identify Similar Solutions, Comparable Products',
      'State-of-the-art benchmarks, existing commercial products, patents, and prior art analysis',
      [{ text: canvas.similarSolutions, bgHex: 'F8CBAD', borderHex: '2D3748' }],
      meta
    ),
    buildSlideXml(
      6,
      'Map Resources & Support Requirements',
      'Hardware, sensor kits, cloud credits, datasets, APIs, and faculty mentorship needs',
      [{ text: canvas.resourcesRequirements, bgHex: 'D1D5DB', borderHex: '2D3748' }],
      meta
    ),
    buildSlideXml(
      7,
      'Proposed Solution & Impact',
      'Target innovation, deliverables, measurable performance metrics, novelty, and societal impact',
      [{ text: canvas.proposedSolution, bgHex: 'FF99CC', borderHex: '2D3748' }],
      meta
    ),
  ];

  // Presentation XML boilerplate files
  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  <Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>
  <Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>
  ${[1, 2, 3, 4, 5, 6, 7]
    .map(
      (n) =>
        `<Override PartName="/ppt/slides/slide${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
    )
    .join('\n  ')}
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`;

  const presentationXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
                xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
                xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldMasterIdLst>
    <p:sldMasterId id="2147483648" r:id="rId8"/>
  </p:sldMasterIdLst>
  <p:sldIdLst>
    ${[1, 2, 3, 4, 5, 6, 7]
      .map((n) => `<p:sldId id="${255 + n}" r:id="rId${n}"/>`)
      .join('\n    ')}
  </p:sldIdLst>
  <p:sldSz cx="12192000" cy="6858000" type="screen16x9"/>
  <p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`;

  const presentationRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${[1, 2, 3, 4, 5, 6, 7]
    .map(
      (n) =>
        `<Relationship Id="rId${n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${n}.xml"/>`
    )
    .join('\n  ')}
  <Relationship Id="rId8" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>
</Relationships>`;

  const slideMasterXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
             xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
             xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="6858000"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>
  <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
  <p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>
</p:sldMaster>`;

  const slideMasterRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;

  const slideLayoutXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
             xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
             xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
             type="blank">
  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="6858000"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>
</p:sldLayout>`;

  const slideLayoutRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>`;

  const slideRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;

  const filesToZip: { path: string; data: string }[] = [
    { path: '[Content_Types].xml', data: contentTypesXml },
    { path: '_rels/.rels', data: rootRelsXml },
    { path: 'ppt/presentation.xml', data: presentationXml },
    { path: 'ppt/_rels/presentation.xml.rels', data: presentationRelsXml },
    { path: 'ppt/slideMasters/slideMaster1.xml', data: slideMasterXml },
    { path: 'ppt/slideMasters/_rels/slideMaster1.xml.rels', data: slideMasterRelsXml },
    { path: 'ppt/slideLayouts/slideLayout1.xml', data: slideLayoutXml },
    { path: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels', data: slideLayoutRelsXml },
  ];

  for (let i = 0; i < 7; i++) {
    filesToZip.push({ path: `ppt/slides/slide${i + 1}.xml`, data: slidesXml[i] });
    filesToZip.push({ path: `ppt/slides/_rels/slide${i + 1}.xml.rels`, data: slideRels });
  }

  const blob = createZipArchive(filesToZip);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const fileName = `problem-enquiry-canvas-${meta.teamName ? meta.teamName.replace(/[^a-zA-Z0-9-_]/g, '_') : 'team'}-presentation.pptx`;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Exports the Problem Enquiry Canvas as a formatted Microsoft Word document (.doc)
 */
export function exportCanvasToWordDoc(canvas: ProblemEnquiryCanvasData, meta: CanvasExportMeta = {}) {
  const formatParagraphs = (text: string | undefined | null) => {
    if (!text || !text.trim()) return '<p style="color:#718096;font-style:italic;">No data recorded yet.</p>';
    return text
      .split('\n')
      .map((line) => `<p style="margin:4px 0;font-size:11pt;line-height:1.5;color:#1A202C;">${escapeXml(line)}</p>`)
      .join('');
  };

  const wordHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <title>Problem Enquiry Canvas Report</title>
      <!--[if gte mso 9]>
      <xml>
        <w:WordDocument>
          <w:View>Print</w:View>
          <w:Zoom>100</w:Zoom>
          <w:DoNotOptimizeForBrowser/>
        </w:WordDocument>
      </xml>
      <![endif]-->
      <style>
        @page {
          size: 8.5in 11in;
          margin: 0.8in 0.8in 0.8in 0.8in;
          mso-header-margin: 0.5in;
          mso-footer-margin: 0.5in;
        }
        body {
          font-family: 'Segoe UI', Calibri, Arial, sans-serif;
          background-color: #FAF8F5;
          color: #1A202C;
          margin: 0;
          padding: 20px;
        }
        .header-banner {
          background-color: #1B4332;
          color: #FFFFFF;
          padding: 24px;
          border-radius: 12px;
          margin-bottom: 24px;
        }
        .header-title {
          font-size: 20pt;
          font-weight: 800;
          margin: 0 0 6px 0;
          color: #FFFFFF;
        }
        .header-sub {
          font-size: 11pt;
          color: #D4C49A;
          margin: 0;
          font-weight: 600;
        }
        .meta-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 24px;
          background-color: #FFFFFF;
          border: 1px solid #E2E8F0;
        }
        .meta-table td {
          padding: 10px 14px;
          border: 1px solid #E2E8F0;
          font-size: 10pt;
        }
        .meta-label {
          font-weight: 700;
          color: #4A5568;
          width: 25%;
          background-color: #F7FAFC;
        }
        .section-box {
          border: 2px solid #2D3748;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 20px;
          page-break-inside: avoid;
        }
        .section-title {
          font-size: 12pt;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin: 0 0 12px 0;
          border-bottom: 2px solid #2D3748;
          padding-bottom: 6px;
          color: #1A202C;
        }
        .grid-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 8px;
        }
        .grid-cell {
          width: 50%;
          padding: 12px;
          border: 1.5px solid #2D3748;
          vertical-align: top;
        }
        .cell-heading {
          font-weight: 800;
          text-decoration: underline;
          margin-bottom: 6px;
          color: #1A202C;
          font-size: 10.5pt;
        }
      </style>
    </head>
    <body>
      <div class="header-banner">
        <h1 class="header-title">STHITIH • PROBLEM ENQUIRY CANVAS</h1>
        <p class="header-sub">Empirical Innovation Framework • © All rights remain with svavas, author, Mr. Mohanakrishna Kalahasthi.</p>
      </div>

      <table class="meta-table">
        <tr>
          <td class="meta-label">Team Name:</td>
          <td><strong>${escapeXml(meta.teamName || 'Project Team')}</strong></td>
          <td class="meta-label">Invite Code:</td>
          <td><code>${escapeXml(meta.inviteCode || 'N/A')}</code></td>
        </tr>
        <tr>
          <td class="meta-label">Problem Statement:</td>
          <td>${escapeXml(meta.problemTitle || meta.psId || 'Selected Problem Statement')}</td>
          <td class="meta-label">Faculty Mentor:</td>
          <td>${escapeXml(meta.mentorName || 'Assigned Faculty Advisor')}</td>
        </tr>
        <tr>
          <td class="meta-label">Copyright Notice:</td>
          <td colspan="3"><strong style="color:#1B4332;">All rights remain with svavas, author, Mr. Mohanakrishna Kalahasthi.</strong></td>
        </tr>
        <tr>
          <td class="meta-label">Last Updated:</td>
          <td>${canvas.lastUpdatedAt ? new Date(canvas.lastUpdatedAt).toLocaleString() : 'Live Workspace'}</td>
          <td class="meta-label">Updated By:</td>
          <td>${escapeXml(canvas.lastUpdatedBy || 'Team')}</td>
        </tr>
      </table>

      <!-- 1. PROBLEM STATEMENT & DESCRIPTION -->
      <div class="section-box" style="background-color: #F8F9FA;">
        <div class="section-title">1. Problem Statement & Description</div>
        ${formatParagraphs(canvas.problemStatement)}
      </div>

      <!-- 2. BREAKDOWN OF PROBLEM AREAS (4 QUADRANTS) -->
      <div class="section-box" style="background-color: #A9D08E;">
        <div class="section-title">2. Breakdown of Problem Areas</div>
        <table class="grid-table">
          <tr>
            <td class="grid-cell" style="background-color: #A9D08E;">
              <div class="cell-heading">Scientific</div>
              ${formatParagraphs(canvas.breakdown.scientific)}
            </td>
            <td class="grid-cell" style="background-color: #A9D08E;">
              <div class="cell-heading">Technical</div>
              ${formatParagraphs(canvas.breakdown.technical)}
            </td>
          </tr>
          <tr>
            <td class="grid-cell" style="background-color: #A9D08E;">
              <div class="cell-heading">Functional</div>
              ${formatParagraphs(canvas.breakdown.functional)}
            </td>
            <td class="grid-cell" style="background-color: #A9D08E;">
              <div class="cell-heading">Generic</div>
              ${formatParagraphs(canvas.breakdown.generic)}
            </td>
          </tr>
        </table>
      </div>

      <!-- 3. FUNDAMENTAL LAWS, RULES, THEORY LINKED -->
      <div class="section-box" style="background-color: #FFE599;">
        <div class="section-title">3. Fundamental Laws, Rules, Theory Linked</div>
        <table class="grid-table">
          <tr>
            <td class="grid-cell" style="background-color: #FFE599;">
              <div class="cell-heading">Science</div>
              ${formatParagraphs(canvas.fundamentalLaws.science)}
            </td>
            <td class="grid-cell" style="background-color: #FFE599;">
              <div class="cell-heading">Technology</div>
              ${formatParagraphs(canvas.fundamentalLaws.technology)}
            </td>
          </tr>
        </table>
      </div>

      <!-- 4. RELATED FRAMEWORK / MATH / LOGIC MODELS -->
      <div class="section-box" style="background-color: #BDD7EE;">
        <div class="section-title">4. Related Framework / Math/ Logic Models Applicable</div>
        <table class="grid-table">
          <tr>
            <td class="grid-cell" style="background-color: #BDD7EE;">
              <div class="cell-heading">Science (Math & Formal)</div>
              ${formatParagraphs(canvas.relatedFrameworks.science)}
            </td>
            <td class="grid-cell" style="background-color: #BDD7EE;">
              <div class="cell-heading">Technology (Logic & System)</div>
              ${formatParagraphs(canvas.relatedFrameworks.technology)}
            </td>
          </tr>
        </table>
      </div>

      <!-- 5. IDENTIFY SIMILAR SOLUTIONS -->
      <div class="section-box" style="background-color: #F8CBAD;">
        <div class="section-title">5. Identify Similar Solutions, Comparable Products</div>
        ${formatParagraphs(canvas.similarSolutions)}
      </div>

      <!-- 6. MAP RESOURCES & SUPPORT REQUIREMENTS -->
      <div class="section-box" style="background-color: #AEAAAA;">
        <div class="section-title">6. Map Resources & Support Requirements</div>
        ${formatParagraphs(canvas.resourcesRequirements)}
      </div>

      <!-- 7. PROPOSED SOLUTION & IMPACT -->
      <div class="section-box" style="background-color: #FF99CC;">
        <div class="section-title">7. Proposed Solution & Impact</div>
        ${formatParagraphs(canvas.proposedSolution)}
      </div>

      <div style="text-align:center;margin-top:30px;font-size:9pt;color:#718096;border-top:1px solid #D8CFBC;padding-top:10px;">
        © Copyright. All rights remain with svavas, author, Mr. Mohanakrishna Kalahasthi. • Generated by Sthitih Empirical Innovation Engine • ${new Date().toLocaleDateString()}
      </div>
    </body>
    </html>
  `;

  const blob = new Blob([wordHtml], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const fileName = `problem-enquiry-canvas-${meta.teamName ? meta.teamName.replace(/[^a-zA-Z0-9-_]/g, '_') : 'team'}-report.doc`;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
