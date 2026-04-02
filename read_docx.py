import zipfile
import xml.etree.ElementTree as ET
import sys

def read_docx(file_path):
    try:
        with zipfile.ZipFile(file_path, 'r') as z:
            xml_content = z.read('word/document.xml')
            
        tree = ET.fromstring(xml_content)
        
        # NS mappings
        ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
        
        text = []
        for p in tree.iter('{' + ns['w'] + '}p'):
            para_text = []
            for t in p.iter('{' + ns['w'] + '}t'):
                if t.text:
                    para_text.append(t.text)
            text.append(''.join(para_text))
            
        with open(file_path + '.txt', 'w', encoding='utf-8') as f:
            f.write('\n'.join(text))
    except Exception as e:
        print(f"Error reading {file_path}: {e}")

if __name__ == '__main__':
    if len(sys.argv) > 1:
        read_docx(sys.argv[1])
