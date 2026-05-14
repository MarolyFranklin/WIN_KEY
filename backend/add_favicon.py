import os
import re

# Favicon tag to insert
FAVICON_TAG = '    <link rel="icon" href="../assets/img/logo.png" type="image/png">\n'
INDEX_FAVICON_TAG = '    <link rel="icon" href="assets/img/logo.png" type="image/png">\n'

def add_favicon():
    for root, dirs, files in os.walk('.'):
        for file in files:
            if file.endswith('.html'):
                path = os.path.join(root, file)
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Check if already exists
                if 'rel="icon"' in content:
                    continue
                
                # Determine relative path to logo
                # For index.html in inicio/, it should be ../assets/...
                # Wait, index.html is in inicio/index.html? Let's check.
                # Output was: ...\inicio\index.html
                # So all files are in subfolders EXCEPT maybe some?
                # All files listed were in subfolders: auth/, carrito/, informacion/, inicio/, productos/, usuario/
                
                tag_to_use = FAVICON_TAG
                
                # Special case if index.html was in root, but it's in inicio/
                
                # Insert before </head> or after existing <link>
                if '</head>' in content:
                    new_content = content.replace('</head>', tag_to_use + '</head>')
                    with open(path, 'w', encoding='utf-8') as f:
                        f.write(new_content)
                    print(f"Added favicon to {path}")

if __name__ == "__main__":
    add_favicon()
