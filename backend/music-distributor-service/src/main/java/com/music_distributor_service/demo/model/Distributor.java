
package com.music_distributor_service.demo.model;

import com.music_distributor_service.demo.enums.DistributorStatus;
import com.music_distributor_service.demo.enums.DistributorType;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "distributors")
public class Distributor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DistributorType distributorType;

    @Column(nullable = false, length = 150)
    private String businessName;

    @Column(nullable = false, length = 150)
    private String contactPersonName;

    @Column(nullable = false, unique = true, length = 150)
    private String contactEmail;

    @Column(nullable = false, unique = true, length = 20)
    private String contactPhone;

    @Column(nullable = false, length = 100)
    private String country;

    @Column(length = 500)
    private String address;

    @Column(length = 100)
    private String websiteUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DistributorStatus status;

    @Column(length = 1000)
    private String rejectionReason;

    private Long reviewedByUserId;

    private LocalDateTime reviewedAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public DistributorType getDistributorType() { return distributorType; }
    public void setDistributorType(DistributorType distributorType) {
        this.distributorType = distributorType;
    }

    public String getBusinessName() { return businessName; }
    public void setBusinessName(String businessName) {
        this.businessName = businessName;
    }

    public String getContactPersonName() { return contactPersonName; }
    public void setContactPersonName(String contactPersonName) {
        this.contactPersonName = contactPersonName;
    }

    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }

    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) {
        this.contactPhone = contactPhone;
    }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getWebsiteUrl() { return websiteUrl; }
    public void setWebsiteUrl(String websiteUrl) {
        this.websiteUrl = websiteUrl;
    }

    public DistributorStatus getStatus() { return status; }
    public void setStatus(DistributorStatus status) { this.status = status; }

    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public Long getReviewedByUserId() { return reviewedByUserId; }
    public void setReviewedByUserId(Long reviewedByUserId) {
        this.reviewedByUserId = reviewedByUserId;
    }

    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
