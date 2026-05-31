package com.kvtlp.backend.quiz.controller;

import com.kvtlp.backend.quiz.dto.SubmissionDTO;
import com.kvtlp.backend.quiz.service.SubmissionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/submissions")
@Tag(name = "Submission Management", description = "APIs for submission management")
public class SubmissionController {

    private final SubmissionService submissionService;
    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }


    @GetMapping("/{id}")
    @Operation(summary = "Get submission by ID")
    public ResponseEntity<SubmissionDTO> getSubmissionById(@PathVariable Long id) {
        return ResponseEntity.ok(submissionService.getSubmissionById(id));
    }

    @GetMapping("/quiz/{quizId}")
    @Operation(summary = "Get submissions by quiz ID")
    public ResponseEntity<List<SubmissionDTO>> getSubmissionsByQuizId(@PathVariable Long quizId) {
        return ResponseEntity.ok(submissionService.getSubmissionsByQuizId(quizId));
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "Get submissions by student ID")
    public ResponseEntity<List<SubmissionDTO>> getSubmissionsByStudentId(@PathVariable Long studentId) {
        return ResponseEntity.ok(submissionService.getSubmissionsByStudentId(studentId));
    }

    @PostMapping
    @Operation(summary = "Submit quiz")
    public ResponseEntity<SubmissionDTO> submitQuiz(@RequestBody SubmissionDTO submissionDTO) {
        SubmissionDTO created = submissionService.submitQuiz(submissionDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update submission")
    public ResponseEntity<Void> updateSubmission(@PathVariable Long id, @RequestBody SubmissionDTO submissionDTO) {
        submissionService.updateSubmission(id, submissionDTO);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete submission")
    public ResponseEntity<Void> deleteSubmission(@PathVariable Long id) {
        submissionService.deleteSubmission(id);
        return ResponseEntity.noContent().build();
    }

}
