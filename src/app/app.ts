import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ResumeData, Project, Certification, SocialLink, CustomSection, SectionStyle } from './resume.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  public selectedTemplate = signal<'modern' | 'minimal-ats' | 'executive' | 'creative-sidebar' | 'tech-standard' | 'harvard' | 'startup-dark' | 'classic-split' | 'bold-typography' | 'functional'>('minimal-ats');

  public targetJobDescription = signal<string>('Frontend Developer with experience in Angular, React, TypeScript, and modern UI/UX workflows.');

  public availableFonts = [
    { name: 'Inherit Default', value: '' },
    { name: 'Inter (Modern Sans)', value: "'Inter', sans-serif" },
    { name: 'Merriweather (Classic Serif)', value: "'Merriweather', serif" },
    { name: 'Poppins (Geometric Sans)', value: "'Poppins', sans-serif" },
    { name: 'Roboto (Clean Sans)', value: "'Roboto', sans-serif" },
    { name: 'Playfair Display (Elegant Serif)', value: "'Playfair Display', serif" },
    { name: 'Cursive / Brush', value: "'Caveat', cursive" }
  ];

  public sectionOrder = ['Summary', 'Experience', 'Projects', 'Education', 'Certifications', 'Skills', 'Custom Sections'];
  public draggedSectionIndex: number | null = null;

  public personalDraggedIndex: number | null = null;
  public activeSettingsContext: string | null = null; // currently opened design settings panel

  public resumeData: ResumeData = {
    fullName: 'Alex Johnson',
    jobTitle: 'Senior Software Engineer',
    email: 'alex.johnson@example.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/alexj',
    github: 'github.com/alexj',
    summary: 'A highly motivated and results-driven senior software engineer with over 5 years of experience building scalable, high-performance web applications.',
    photoUrl: null,
    config: {
      fontFamily: "'Inter', sans-serif",
      fontSize: 14,
      primaryColor: '#2563eb',
      multiPage: false,
      personalInfoOrder: ['Name', 'Job Title', 'Location', 'Email', 'Phone', 'LinkedIn', 'GitHub'],
      personalInfoHorizontal: true
    },
    sectionStyles: {
      'Personal Info': { fontSize: 14, color: '#333333', fontFamily: '' },
      'Summary': { fontSize: 13, color: '#444444', fontFamily: '' },
      'Experience': { fontSize: 13, color: '#000000', fontFamily: '' },
      'Projects': { fontSize: 13, color: '#000000', fontFamily: '' },
      'Education': { fontSize: 13, color: '#000000', fontFamily: '' },
      'Certifications': { fontSize: 13, color: '#000000', fontFamily: '' },
      'Skills': { fontSize: 13, color: '#000000', fontFamily: '' }
    },
    experience: [
      {
        company: 'Tech Solutions Inc.',
        role: 'Lead Frontend Developer',
        startDate: 'Jan 2020',
        endDate: 'Present',
        description: '• Architected and developed a massive enterprise dashboard using Angular 17 and RxJS.\n• Led a team of 4 engineers to migrate legacy React architecture to a modern Angular monorepo.'
      }
    ],
    education: [
      { institution: 'University of Technology', degree: 'B.S. in Computer Science', graduationYear: '2017' }
    ],
    skills: 'Angular, React, TypeScript, Node.js, HTML5/CSS3',
    projects: [
      { title: 'Open Source ATS Tracker', link: 'https://github.com/alexj/ats-tracker', technologies: 'Angular, Node.js', description: 'Built an application to track job compatibility.' }
    ],
    certifications: [
      { name: 'AWS Certified Solutions Architect', issuer: 'Amazon Web Services', date: 'Aug 2023', description: '' }
    ],
    customSections: [],
    socialLinks: [] // deprecated for directly using linkedin and github fields
  };

  public showAtsDetails = signal(false);

  // --- HTML5 Drag & Drop (Main Sections) ---
  onDragStart(index: number) { this.draggedSectionIndex = index; }
  onDragOver(event: Event, index: number) { event.preventDefault(); }
  onDrop(event: Event, index: number) {
    event.preventDefault();
    if (this.draggedSectionIndex !== null && this.draggedSectionIndex !== index) {
      const items = [...this.sectionOrder];
      const draggedItem = items[this.draggedSectionIndex];
      items.splice(this.draggedSectionIndex, 1);
      items.splice(index, 0, draggedItem);
      this.sectionOrder = items;
    }
    this.draggedSectionIndex = null;
  }

  // --- HTML5 Drag & Drop (Personal Info Items) ---
  onPersonalDragStart(index: number) { this.personalDraggedIndex = index; }
  onPersonalDragOver(event: Event, index: number) { event.preventDefault(); }
  onPersonalDrop(event: Event, index: number) {
    event.preventDefault();
    const order = this.resumeData.config.personalInfoOrder;
    if (order && this.personalDraggedIndex !== null && this.personalDraggedIndex !== index) {
      const draggedItem = order[this.personalDraggedIndex];
      order.splice(this.personalDraggedIndex, 1);
      order.splice(index, 0, draggedItem);
    }
    this.personalDraggedIndex = null;
  }

  // --- Design Settings Toggle ---
  toggleDesignSettings(section: string) {
    if (this.activeSettingsContext === section) {
      this.activeSettingsContext = null;
    } else {
      this.activeSettingsContext = section;
      if (!this.resumeData.sectionStyles[section]) {
        this.resumeData.sectionStyles[section] = { fontSize: 13, color: '#000000', fontFamily: '' };
      }
    }
  }

  // --- ATS Evaluator ---
  public atsEvaluation = computed(() => {
    let score = 50;
    const checks = [];
    if (['minimal-ats', 'harvard', 'tech-standard', 'executive'].includes(this.selectedTemplate())) score += 20;
    else score += 5;

    let contacts = 0;
    if (this.resumeData.fullName) contacts++;
    if (this.resumeData.email) contacts++;
    if (this.resumeData.phone) contacts++;
    if (this.resumeData.linkedin) contacts++;
    if (contacts >= 3) score += 10;

    if (this.resumeData.experience.length > 0) score += 10;
    if (this.resumeData.education.length > 0) score += 5;
    if (this.resumeData.skills.length > 10) score += 5;

    return { total: Math.min(100, score), checks: [] };
  });

  public get atsScoreColor() {
    const sc = this.atsEvaluation().total;
    if (sc >= 85) return '#00ffcc';
    if (sc >= 65) return '#ffcc00';
    return '#ff3366';
  }

  // --- AI Text Enhancer ---
  public generatingAi = signal<string | null>(null);
  public aiDrafts: { [key: string]: string } = {};

  public enhanceWithAI(keyId: string, type: 'summary' | 'experience' | 'project' | 'certification', index?: number) {
    this.generatingAi.set(keyId);
    let originalText = '';

    if (type === 'summary') originalText = this.resumeData.summary;
    if (type === 'experience' && index !== undefined) originalText = this.resumeData.experience[index].description;
    if (type === 'project' && index !== undefined) originalText = this.resumeData.projects[index].description;
    if (type === 'certification' && index !== undefined) originalText = this.resumeData.certifications[index].description || '';

    setTimeout(() => {
      let polished = '';
      if (type === 'summary') polished = `Dynamic, highly-driven professional with a proven track record of consistently exceeding key performance indicators. Recognized for bridging technical expertise with strategic vision...`;
      else if (type === 'experience') polished = `• Spearheaded critical organizational initiatives, directly contributing to a 35% improvement in departmental workflow.\n• Designed robust solutions leveraging modern frameworks.`;
      else if (type === 'project') polished = `• Designed and launched a fully robust module, driving immediate end-user engagement.\n• Overcame significant bottlenecks increasing runtime by 50%.`;
      else polished = `Demonstrated exceptional aptitude completing advanced coursework.`;

      this.aiDrafts[keyId] = polished;
      this.generatingAi.set(null);
    }, 1500);
  }

  public applyAiDraft(keyId: string, type: string, index?: number) {
    const text = this.aiDrafts[keyId];
    if (type === 'summary') this.resumeData.summary = text;
    if (type === 'experience' && index !== undefined) this.resumeData.experience[index].description = text;
    if (type === 'project' && index !== undefined) this.resumeData.projects[index].description = text;
    if (type === 'certification' && index !== undefined) this.resumeData.certifications[index].description = text;
    delete this.aiDrafts[keyId];
  }

  public discardAiDraft(keyId: string) { delete this.aiDrafts[keyId]; }

  // --- HTML Formatting Helpers ---
  public formatTextarea(event: MouseEvent, openTag: string, closeTag: string) {
    const btn = event.target as HTMLElement;
    const textarea = btn.closest('.form-group')?.querySelector('textarea') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    if (start === end) {
      textarea.value += `${openTag}Text${closeTag}`;
    } else {
      const text = textarea.value;
      const selected = text.substring(start, end);
      textarea.value = text.substring(0, start) + openTag + selected + closeTag + text.substring(end);
    }
    textarea.dispatchEvent(new Event('input'));
  }

  // --- Array Modifiers ---
  public addExperience() { this.resumeData.experience.push({ company: '', role: '', startDate: '', endDate: '', description: '' }); }
  public removeExperience(index: number) { this.resumeData.experience.splice(index, 1); }
  public addEducation() { this.resumeData.education.push({ institution: '', degree: '', graduationYear: '' }); }
  public removeEducation(index: number) { this.resumeData.education.splice(index, 1); }
  public addProject() { this.resumeData.projects.push({ title: '', link: '', description: '', technologies: '' }); }
  public removeProject(index: number) { this.resumeData.projects.splice(index, 1); }
  public addCertification() { this.resumeData.certifications.push({ name: '', issuer: '', date: '' }); }
  public removeCertification(index: number) { this.resumeData.certifications.splice(index, 1); }
  public addCustomSection() { this.resumeData.customSections.push({ id: 'c-' + Date.now(), title: 'New Section', content: '' }); }
  public removeCustomSection(index: number) { this.resumeData.customSections.splice(index, 1); }

  public onPhotoUpload(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => { this.resumeData.photoUrl = e.target?.result as string; };
      reader.readAsDataURL(file);
    }
  }

  public selectTemplate(template: any) { this.selectedTemplate.set(template); }
  public toggleAtsDetails() { this.showAtsDetails.set(!this.showAtsDetails()); }

  // --- Export Options ---
  public exportPDF() { window.print(); }

  public exportWord() {
    const element = document.getElementById('resume-sheet-content');
    if (!element) return;
    const preHtml = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><title>Resume Output</title></head><body>`;
    const postHtml = "</body></html>";
    const blob = new Blob(['\ufeff', preHtml + element.innerHTML + postHtml], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = url; downloadLink.download = "Resume_30.doc";
    document.body.appendChild(downloadLink); downloadLink.click(); document.body.removeChild(downloadLink);
  }
}
