"""Rebuild native reference chapters from the three supplied source documents.
No inferred local approvals, clinical recipes, citations or quiz answers.
Run with the bundled Python runtime; no third-party packages required.
"""
import collections
import hashlib
import json
import re
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'content/imports/source'
OUT = ROOT / 'src/content/procedures'
pack = json.loads((SOURCE / 'Bench_Complete_App_Content.json').read_text(encoding='utf-8-sig'))
overlay = json.loads((SOURCE / 'uith-ilorin.json').read_text(encoding='utf-8-sig'))
mapping = [('phlebotomy', 'collection'), ('haematology', 'general'),
           ('haematology', 'blood-bank'), ('microbiology', 'bacteriology'),
           ('microbiology', 'parasitology'), ('histopathology', 'tissue'),
           ('chemical-pathology', 'chemistry'), ('immunology', 'serology'),
           ('molecular-systems', 'molecular')]
report = {'files': [], 'chapters': [], 'uncitedBlocks': 0, 'unresolvedCitations': [],
          'localProcedureTemplates': 0, 'notes': [
              'Imported chapters preserve the educational source structure; they are not completed 14-block clinical SOPs.',
              'No local parameters or clinical approvals inferred. Earlier user-confirmed tube notes remain in the existing venipuncture manual.',
              'Ten-week schedules in supplied teaching material are examples, not Daniel\u2019s 24-week posting record.',
              'DOCX-only passages retained as a separate supplement; differences do not overwrite existing manuals.',
              'WHO PEP timing checked against https://www.who.int/publications/i/item/9789240095137; CLSI M100 Ed36 (2026) existence checked against https://clsi.org/shop/packages/ast-m100-pkg/. Other cited sources have not been individually verified.'
          ]}
for f in SOURCE.iterdir():
    report['files'].append({'name': f.name, 'sha256': hashlib.sha256(f.read_bytes()).hexdigest(), 'bytes': f.stat().st_size})

def sid(s):
    return re.sub(r'[^a-z0-9-]+', '-', s.lower()).strip('-')

def clean(s):
    return re.sub(r'\brods\b', 'Bacilli', str(s))

def norm(s):
    return re.sub(r'\s+', ' ', re.sub(r'^\d+\.\s*', '', s)).strip()

def source(s):
    citation = s['citation']
    # STD and TEXT are assigned only to recognisable source classes, not the draft itself.
    tier = '[STD]' if re.search(r'World Health Organization|\bWHO\b|\bCLSI\b|\bISO 15189\b|\bNBSC\b|\bMLSCN\b', citation) else '[TEXT]' if re.search(r'Cheesbrough|Dacie|Tietz|Bancroft|Bailey|AABB Technical Manual', citation) else '[SOURCE TIER UNCONFIRMED]'
    result = {'id': sid(s['id']), 'title': tier + ' ' + citation, 'version': 'As cited in supplied educational edition 1.0',
              'note': 'Citation retained from the supplied document; claim-level support and current applicability require verification. Confirm clinical values against your laboratory SOP and reagent insert.'}
    if s.get('urls'):
        result['url'] = s['urls'][0]
    return result

def convert(b, sources, context):
    refs = [sid(x) for x in b.get('source_ids', [])]
    known = {x['id'] for x in sources}
    for ref in refs:
        if ref not in known:
            sources.append({'id': ref, 'title': 'Unresolved citation: ' + ref, 'version': 'Supplied draft', 'note': '[CONFIRM AT BENCH: obtain and verify this source before clinical use.]'})
            report['unresolvedCitations'].append({'chapter': context, 'source': ref})
    if not refs:
        refs = ['import-provenance']
        report['uncitedBlocks'] += 1
    if b['type'] == 'table':
        return {'type': 'table', 'caption': 'Source table · educational reference', 'columns': [clean(x) for x in b['headers']], 'rows': [[clean(x) for x in r] for r in b['rows']], 'sourceIds': refs}
    if b['type'] not in ['heading', 'paragraph', 'numbered_item']:
        raise ValueError('Unsupported block ' + b['type'])
    text = clean(b['text'])
    if b['type'] == 'numbered_item':
        text = str(b['number']) + '. ' + text
    if b['type'] == 'heading':
        return {'type': 'callout', 'title': text, 'text': 'From the supplied manual.', 'tone': 'info', 'sourceIds': refs}
    return {'type': 'text', 'text': text, 'sourceIds': refs}

def page(id, title, location, sections, volume=None, local=None):
    sources = [source(s) for s in (volume or {}).get('sources', [])]
    sources.append({'id': 'import-provenance', 'title': '[CONFIRM AT BENCH] Claim-level source verification pending',
                    'version': 'Supplied educational edition 1.0 · 2 October 2026',
                    'note': 'Imported from the supplied JSON/Word manual. This passage has no linked claim-level citation. This provenance is not LOCAL, STD or TEXT evidence. Verify the underlying reference before clinical use.'})
    result = {'schemaVersion': 2, 'kind': 'reference', 'id': id, 'departmentId': location[0], 'benchId': location[1],
              'title': title, 'subtitle': ('Volume ' + str(volume['volume_number']) + ' · ' if volume else '') + 'Educational reference · imported 2026',
              'category': 'Imported reference', 'version': '1.0-import-2026-10-04', 'updatedAt': '2026-10-04', 'status': 'educational',
              'localReview': 'Educational draft, not a UITH-approved SOP. Confirm clinical values, equipment, timings, volumes and release criteria against the current local SOP and reagent insert. Source tiers describe cited documents, not verification of each claim.',
              'summary': 'Read the supplied chapter, its tables and cases alongside your approved bench method. Local configuration and sources are below.',
              'keywords': [title, (volume or {}).get('department', '')], 'sources': sources, 'localRequirements': [],
              'sections': [{'id': 'aim', 'title': 'Read first', 'summary': 'Scope and clinical-use limits', 'blocks': [
                  {'type': 'callout', 'title': 'Educational reference · source review pending', 'text': 'This chapter retains the source document\u2019s structure. It is not a complete, locally configured procedure. No operational Bench Mode is enabled for imported reference chapters. Confirm all clinical values against the laboratory SOP and reagent insert.', 'tone': 'warning', 'sourceIds': ['import-provenance']}
              ]}], 'steps': [], 'qa': []}
    for i, s in enumerate(sections):
        result['sections'].append({'id': 'chapter-' + str(i + 1), 'title': s['title'], 'summary': 'Supplied manual content', 'blocks': [convert(b, sources, id) for b in s['blocks']]})
        for b in s['blocks']:
            if b['type'] == 'table' and b['headers'] == ['Prompt', 'Answer points']:
                for row in b['rows']:
                    result['qa'].append({'id': 'import-qa-' + str(len(result['qa']) + 1), 'question': clean(row[0]), 'answer': clean(row[1]), 'sourceIds': [sid(x) for x in b.get('source_ids', [])] or ['import-provenance']})
    if result['qa']:
        result['sections'].append({'id': 'qa', 'title': 'Q&A bank', 'summary': 'Original supplied questions and answer points', 'blocks': []})
    if local:
        report['localProcedureTemplates'] += 1
        result['localRequirements'] = ['[CONFIRM AT BENCH: ' + k.replace('_', ' ') + ']' for k, value in local['parameters'].items() if value is None]
        if any(value is not None for value in local['parameters'].values()):
            raise ValueError('Local values now populated: review evidence and approval before reimporting.')
    result['sections'].append({'id': 'sources', 'title': 'Sources & local confirmation', 'summary': 'References and pending UITH settings', 'blocks': []})
    (OUT / (id + '.json')).write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    report['chapters'].append({'id': id, 'title': title, 'bench': location[1], 'sections': len(sections)})
    return result

all_text = set()
for v in pack['volumes']:
    vi = v['volume_number']
    loc = mapping[vi - 1]
    dep = next(d for d in overlay['departments'] if d['volume_id'] == v['id'])
    for c in v['chapters']:
        chapterloc = loc
        if vi == 5 and c['number'] in [5, 6]: chapterloc = ('microbiology', 'mycology')
        if vi == 6 and c['number'] == 7: chapterloc = ('histopathology', 'cytology')
        if vi == 9 and c['number'] >= 5: chapterloc = ('molecular-systems', 'lab-systems')
        sections = ([{'title': c['title'], 'blocks': c['blocks']}] if c['blocks'] else []) + c['sections']
        local = next((p for p in dep['procedures'] if p['source_chapter_id'] == c['id']), None)
        page(c['id'], c['title'], chapterloc, sections, v, local)
    config = []
    for group in ['department_level', 'department_specific_fields']:
        for key, value in dep.get(group, {}).items():
            config.append({'type': 'paragraph', 'text': '[CONFIRM AT BENCH: ' + key.replace('_', ' ') + ']' if value is None else key.replace('_', ' ') + ': ' + str(value)})
    page(v['id'] + '-overview', v['department'] + ' · introduction & local checklist', loc,
         [{'title': 'Volume introduction', 'blocks': v['front_matter']}, {'title': 'UITH department configuration', 'blocks': config}], v)
    for b in v['content_blocks']:
        if b['type'] == 'table':
            all_text.update(norm(str(x)) for row in [b['headers']] + b['rows'] for x in row)
        else:
            all_text.add(norm(b['text']))

# Compare the DOCX in reading order; retain full tables if any cell differs.
ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
with zipfile.ZipFile(SOURCE / 'Bench_Complete_Manual_Volumes_1_to_9 (2).docx') as z:
    body = ET.fromstring(z.read('word/document.xml')).find('w:body', ns)
def txt(e): return ''.join(t.text or '' for t in e.findall('.//w:t', ns))
extras = []
matched = 0
for node in body:
    if node.tag.endswith('}p'):
        text = txt(node)
        if not text.strip(): continue
        if norm(text) in all_text:
            matched += 1
        else:
            extras.append({'type': 'paragraph', 'text': text})
    elif node.tag.endswith('}tbl'):
        rows = [[txt(cell) for cell in row.findall('w:tc', ns)] for row in node.findall('w:tr', ns)]
        if rows and any(norm(cell) not in all_text for row in rows for cell in row):
            width = max(len(row) for row in rows)
            rows = [row + [''] * (width - len(row)) for row in rows]
            extras.append({'type': 'table', 'headers': rows[0], 'rows': rows[1:]})
        else:
            matched += sum(len(row) for row in rows)
report['docxMatchedParagraphsOrCells'] = matched
report['docxAdditionalBlocks'] = len(extras)
page('bench-docx-supplement', 'Word manual · additional notes & assessment forms', ('molecular-systems', 'lab-systems'),
     [{'title': 'Additional passages ' + str(i // 12 + 1), 'blocks': extras[i:i+12]} for i in range(0, len(extras), 12)])
globalblocks = [{'type': 'paragraph', 'text': '[CONFIRM AT BENCH: ' + k.replace('_', ' ') + ']' if v is None else k.replace('_', ' ') + ': ' + str(v)} for k, v in overlay['lab_level'].items()]
globalblocks.append({'type': 'paragraph', 'text': 'Configuration status: ' + overlay['status'] + '. Null means missing; N/A must be explicitly verified. No source configuration is approved.'})
page('bench-uith-configuration', 'UITH · laboratory configuration checklist', ('molecular-systems', 'lab-systems'), [{'title': 'Institutional confirmation', 'blocks': globalblocks}])
(ROOT / 'content/imports/import-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'nativeReferences': len(report['chapters']), 'unlinkedBlocks': report['uncitedBlocks'], 'localTemplates': report['localProcedureTemplates'], 'docxAdditionalBlocks': len(extras), 'unresolvedCitations': len(report['unresolvedCitations'])}))
