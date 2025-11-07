from pathlib import Path
from typing import Dict, List
from config_loader import load_site_config

def generate_app_listing_html() -> str:
    """Generate HTML for app listing with DaisyUI card components.

    Returns:
        HTML string for the content section.
    """
    config = load_site_config()
    apps = config["apps"]

    html_parts = ['<div class="container mx-auto max-w-7xl p-8">']

    for technology in apps:
        tech = technology["technology"]

        html_parts.append(f'    <!-- {tech} Section -->')
        html_parts.append(f'    <section class="mb-16">')
        html_parts.append(f'        <h2 class="text-3xl font-bold mb-6">{tech}</h2>')
        html_parts.append(f'        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">')

        for app in technology["items"]:
            name = app["name"]
            link = app["link"]
            desc = app.get("description", "")
            thumb = app.get("thumbnail", "")
            date = app.get("date", "")

            # Start card
            html_parts.append('            <div class="card bg-base-200 shadow-md hover:shadow-lg transition-shadow">')

            # Optional thumbnail
            if thumb:
                html_parts.append(f'                <figure><img src="{thumb}" alt="{name}" class="rounded-t-xl object-cover h-48 w-full"/></figure>')

            html_parts.append('                <div class="card-body">')

            # Card title + date line
            html_parts.append('                    <div class="flex justify-between items-start mb-1">')
            html_parts.append(f'                        <h3 class="card-title text-lg font-semibold">{name}</h3>')
            if date:
                html_parts.append(f'                        <span class="text-xs opacity-70">{date}</span>')
            html_parts.append('                    </div>')

            # Optional description
            if desc:
                html_parts.append(f'                    <p class="text-sm opacity-80">{desc}</p>')

            # Button
            html_parts.append('                    <div class="card-actions justify-end mt-4">')
            html_parts.append(f'                        <a href="{link}" class="btn btn-sm btn-primary" target="_blank">Open App</a>')
            html_parts.append('                    </div>')

            html_parts.append('                </div>')
            html_parts.append('            </div>')  # end card

        html_parts.append('        </div>')  # end grid
        html_parts.append('    </section>')

    html_parts.append('</div>')
    return '\n'.join(html_parts)
    
if __name__ == '__main__':
    generate_app_listing_html()
    