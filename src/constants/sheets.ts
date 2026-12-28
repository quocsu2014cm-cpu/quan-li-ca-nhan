export const SHEET_SCHEMAS: Record<string, string[]> = {
  CONFIG: ["Key", "Value", "Description", "UpdatedAt"],
  USERS: ["UserID", "Email", "Name", "Role", "AvatarURL", "Status", "CreatedAt", "UpdatedAt"],
  TASKS: [
    "TaskID", "UserID", "Title", "Description", "Category", "StartDate", "DueDate",
    "Priority", "Status", "Assignee", "GoalID", "Notes", "Attachments",
    "CompletedAt", "CompletedBy", "Recurrence", "CreatedAt", "UpdatedAt", "IsDeleted"
  ],
  TASK_CHECKLIST: ["ItemID", "TaskID", "UserID", "Title", "IsCompleted", "CreatedAt", "UpdatedAt"],
  GOALS: [
    "GoalID", "UserID", "Title", "Description", "Category", "PeriodType", "StartDate",
    "EndDate", "Priority", "TargetValue", "CurrentValue", "Unit", "ProgressPercent",
    "Status", "Notes", "CreatedAt", "UpdatedAt", "IsDeleted"
  ],
  MILESTONES: ["MilestoneID", "GoalID", "UserID", "Title", "DueDate", "IsCompleted", "CreatedAt", "UpdatedAt"],
  ACHIEVEMENTS: [
    "AchievementID", "UserID", "Title", "Description", "Category", "AchievedDate",
    "ValueOrMeaning", "Result", "ImageURL", "Attachments", "GoalID", "CreatedAt", "UpdatedAt", "IsDeleted"
  ],
  JOURNAL: [
    "JournalID", "UserID", "Title", "Content", "EntryDate", "Category",
    "Mood", "Tags", "Images", "Attachments", "IsFavorite", "CreatedAt", "UpdatedAt", "IsDeleted"
  ],
  KNOWLEDGE: [
    "KnowledgeID", "UserID", "Title", "Description", "Content", "Author",
    "Source", "URL", "Category", "Tags", "SavedDate", "Attachments",
    "IsFavorite", "CreatedAt", "UpdatedAt", "IsDeleted"
  ],
  HABITS: [
    "HabitID", "UserID", "Name", "Description", "Frequency", "StartDate",
    "Target", "Status", "CreatedAt", "UpdatedAt", "IsDeleted"
  ],
  HABIT_LOGS: ["LogID", "HabitID", "UserID", "LogDate", "IsCompleted", "Notes", "CreatedAt", "UpdatedAt"],
  CATEGORIES: ["CategoryID", "UserID", "Module", "Name", "Color", "CreatedAt", "UpdatedAt"],
  ATTACHMENTS: ["AttachmentID", "UserID", "Module", "RecordID", "FileID", "FileName", "MimeType", "Size", "CreatedAt"],
  ACTIVITY_LOG: ["LogID", "UserID", "Action", "Module", "RecordID", "Details", "CreatedAt"],
};