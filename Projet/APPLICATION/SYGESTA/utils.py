from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle
from io import BytesIO
from datetime import datetime

def generate_attestation_pdf(stagiaire):
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=72, leftMargin=72, topMargin=72, bottomMargin=18)
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'TitleStyle', parent=styles['Heading1'], fontSize=24, textColor=colors.HexColor('#2C3E50'), 
        alignment=1, spaceAfter=30
    )
    body_style = ParagraphStyle(
        'BodyStyle', parent=styles['Normal'], fontSize=12, leading=18, alignment=4, spaceAfter=12
    )

    elements = []

    # Logo Placeholder / Header SYGESTA
    elements.append(Paragraph("SYGESTA SAS", title_style))
    elements.append(Paragraph("Système de Gestion des Stagiaires (SYGESTA)", ParagraphStyle('Sub', parent=styles['Normal'], alignment=1, fontSize=10)))
    elements.append(Spacer(1, 40))

    # Title
    elements.append(Paragraph("ATTESTATION DE FIN DE STAGE", title_style))
    elements.append(Spacer(1, 20))

    # Content
    content = f"""
    Je soussigné, Monsieur l'Administrateur de <b>SYGESTA SAS</b>, certifie que :<br/><br/>
    <b>Monsieur / Madame {stagiaire.user.get_full_name()}</b><br/>
    Email : {stagiaire.user.email}<br/><br/>
    a effectué un stage au sein de notre entreprise en qualité de <b>{stagiaire.filiere}</b>.<br/><br/>
    Le stage s'est déroulé du <b>{stagiaire.date_debut or '...'}</b> au <b>{stagiaire.date_fin or '...'}</b>, 
    sous le thème :<br/>
    <i>"{stagiaire.theme or 'Non défini'}"</i>.<br/><br/>
    Durant cette période, le stagiaire a fait preuve de sérieux et de rigueur, accomplissant les missions confiées 
    avec efficacité et professionnalisme.
    """
    elements.append(Paragraph(content, body_style))
    elements.append(Spacer(1, 50))

    # Signature
    elements.append(Paragraph(f"Fait à Douala, le {datetime.now().strftime('%d/%m/%Y')}", body_style))
    elements.append(Spacer(1, 20))
    elements.append(Paragraph("<b>La Direction Générale</b>", ParagraphStyle('Sign', parent=body_style, alignment=2)))
    
    # Build
    doc.build(elements)
    
    pdf = buffer.getvalue()
    buffer.close()
    return pdf
