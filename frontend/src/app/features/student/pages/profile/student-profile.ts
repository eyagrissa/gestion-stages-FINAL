
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  StudentService,
  StudentProfile
} from '../../../../core/student/student.service';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-profile.html',
  styleUrl: './student-profile.scss'
})
export class StudentProfileComponent implements OnInit {

  profile: StudentProfile = {
    id: 0,
    fullName: '',
    email: '',
    university: '',
    specialization: '',
    studyLevel: '',
    phone: '',
    cvUrl: '',
    linkedinUrl: '',
    githubUrl: ''
  };

  loading = true;
  saving = false;
  uploadingCv = false;
  successMessage = '';
  errorMessage = '';
  skillsInput = 'Angular, Spring Boot, SQL, Git';

  get cvEvaluation(): { score: number; label: string; strengths: string[]; remarks: string[] } {
    let score = 0;
    const strengths: string[] = [];
    const remarks: string[] = [];

    if (this.profile.cvUrl) {
      score += 30;
      strengths.push('CV (PDF ou Word) bien déposé et prêt pour les candidatures.');
    } else {
      remarks.push('Déposez votre CV (PDF ou Word) pour débloquer les candidatures et gagner +30 pts.');
    }

    if (this.profile.university && this.profile.specialization && this.profile.studyLevel) {
      score += 25;
      strengths.push(`Parcours académique complet (${this.profile.university} · ${this.profile.studyLevel}).`);
    } else {
      remarks.push('Complétez votre établissement, spécialité et niveau d’études (+25 pts).');
    }

    if (this.profile.phone) {
      score += 10;
      strengths.push('Numéro de téléphone renseigné pour les entretiens.');
    } else {
      remarks.push('Ajoutez un numéro de téléphone joignable (+10 pts).');
    }

    if (this.profile.linkedinUrl || this.profile.githubUrl) {
      score += 20;
      strengths.push('Liens professionnels (LinkedIn / GitHub) présents.');
    } else {
      remarks.push('Ajoutez votre profil LinkedIn ou GitHub pour rassurer les recruteurs (+20 pts).');
    }

    const skillsCount = this.skillsInput.split(',').map(s => s.trim()).filter(Boolean).length;
    if (skillsCount >= 3) {
      score += 15;
      strengths.push(`${skillsCount} compétences techniques déclarées.`);
    } else {
      remarks.push('Listez au moins 3 compétences clés (ex: Angular, Java, Python) (+15 pts).');
    }

    const label = score >= 80 ? 'Excellent · Prêt à postuler' : score >= 55 ? 'Bon · Quelques améliorations' : 'À renforcer';
    return { score, label, strengths, remarks };
  }

  constructor(private studentService: StudentService) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading = true;

    this.studentService.getMyProfile().subscribe({
      next: (data: StudentProfile) => {
        this.profile = data;
        this.loading = false;
      },
      error: (error: any) => {
        this.errorMessage =
          error.error?.message || 'Impossible de charger le profil.';
        this.loading = false;
      }
    });
  }

  uploadCv(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.successMessage = '';
    this.errorMessage = '';

    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const validExt = lowerName.endsWith('.pdf') || lowerName.endsWith('.doc') || lowerName.endsWith('.docx');
    if (!validExt) {
      this.errorMessage = 'Veuillez sélectionner un fichier PDF ou Word (.doc, .docx).';
      input.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      this.errorMessage = 'Le CV ne doit pas dépasser 10 Mo.';
      input.value = '';
      return;
    }

    this.uploadingCv = true;

    this.studentService.uploadCv(file).subscribe({
      next: (result) => {
        const updatedProfile = {
          ...this.profile,
          cvUrl: result.documentId
        };

        this.studentService.updateMyProfile(updatedProfile).subscribe({
          next: (data) => {
            this.profile = data;
            this.successMessage = 'CV téléversé et enregistré avec succès.';
            this.uploadingCv = false;
            input.value = '';
          },
          error: (error: any) => {
            this.errorMessage =
              error.error?.message ||
              'Le fichier a été téléversé, mais son association au profil a échoué.';
            this.uploadingCv = false;
            input.value = '';
          }
        });
      },
      error: (error: any) => {
        this.errorMessage =
          error.error?.message || 'Impossible de téléverser le CV.';
        this.uploadingCv = false;
        input.value = '';
      }
    });
  }

  saveProfile(): void {
    this.saving = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.studentService.updateMyProfile(this.profile).subscribe({
      next: (data: StudentProfile) => {
        this.profile = data;
        this.successMessage = 'Profil mis à jour avec succès !';
        this.saving = false;
      },
      error: (error: any) => {
        this.errorMessage =
          error.error?.message || 'Erreur lors de la sauvegarde.';
        this.saving = false;
      }
    });
  }
}
