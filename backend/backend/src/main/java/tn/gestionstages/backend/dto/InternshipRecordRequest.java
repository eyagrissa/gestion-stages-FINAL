package tn.gestionstages.backend.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Size;

public record InternshipRecordRequest(
    @Size(max = 255, message = "Student information must not exceed 255 characters")
    String studentInformation,

    @Size(max = 255, message = "Academic supervisor must not exceed 255 characters")
    String academicSupervisor,

    @Size(max = 255, message = "Director validation must not exceed 255 characters")
    String directorValidation,

    @Size(max = 255, message = "Jury president must not exceed 255 characters")
    String juryPresident,

    @Size(max = 255, message = "Jury reporter must not exceed 255 characters")
    String juryReporter,

    LocalDate defenseDate,

    @Size(max = 255, message = "Defense location must not exceed 255 characters")
    String defenseLocation,

    @Size(max = 255, message = "Final decision must not exceed 255 characters")
    String finalDecision
) {}
