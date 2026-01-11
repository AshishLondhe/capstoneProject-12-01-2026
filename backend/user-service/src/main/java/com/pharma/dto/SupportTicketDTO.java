package com.pharma.dto;

import com.pharma.entity.SupportTicket;

import java.time.LocalDateTime;

public class SupportTicketDTO {
    private Long id;
    private Long ticketId;
    private String subject;
    private String description;
    private SupportTicket.TicketCategory category;
    private SupportTicket.TicketStatus status;
    private SupportTicket.TicketPriority priority;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String userName;
    private String userEmail;

    public SupportTicketDTO() {}

    public SupportTicketDTO(SupportTicket ticket) {
        this.id = ticket.id;  // PanacheEntity uses public field 'id'
        this.ticketId = ticket.getTicketId();
        this.subject = ticket.getSubject();
        this.description = ticket.getDescription();
        this.category = ticket.getCategory();
        this.status = ticket.getStatus();
        this.priority = ticket.getPriority();
        this.createdAt = ticket.getCreatedAt();
        this.updatedAt = ticket.getUpdatedAt();
        
        // Safely get user information
        if (ticket.getUser() != null) {
            this.userName = ticket.getUser().getName();
            this.userEmail = ticket.getUser().getEmail();
        }
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTicketId() { return ticketId; }
    public void setTicketId(Long ticketId) { this.ticketId = ticketId; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public SupportTicket.TicketCategory getCategory() { return category; }
    public void setCategory(SupportTicket.TicketCategory category) { this.category = category; }

    public SupportTicket.TicketStatus getStatus() { return status; }
    public void setStatus(SupportTicket.TicketStatus status) { this.status = status; }

    public SupportTicket.TicketPriority getPriority() { return priority; }
    public void setPriority(SupportTicket.TicketPriority priority) { this.priority = priority; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
}
