package com.kvtlp.backend.quiz.entity;

import com.kvtlp.backend.common.BaseEntity;
import jakarta.persistence.*;

@Entity
@Table(name = "quizzes")
public class Quiz extends BaseEntity {

    @Column(name = "program_id", nullable = false)
    private Long programId;

    @Column(nullable = false)
    private String title;

    @Column(name = "total_marks", nullable = false)
    private Integer totalMarks;


    public Long getProgramId() {
        return programId;
    }

    public void setProgramId(Long programId) {
        this.programId = programId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Integer getTotalMarks() {
        return totalMarks;
    }

    public void setTotalMarks(Integer totalMarks) {
        this.totalMarks = totalMarks;
    }

}
