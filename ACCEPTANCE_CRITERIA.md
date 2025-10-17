# Merchant Connection Management - Acceptance Criteria

## Epic Overview
Build a merchant connection management system that allows users to view, configure, and monitor payment processor connections (Stripe Connect, Payrix, Jaris) across multiple merchants with support for advanced onboarding requirements tracking with visual progress indicators.

---

## Ticket 1: Merchant Table & Basic Infrastructure

### User Story
As a user, I need to view a list of merchants with their connection statuses so I can quickly identify which merchants need attention.

### Acceptance Criteria
- [x] Display merchant table with columns: Merchant Name, Merchant ID, External ID, Labels, Plan
- [x] Include connection status columns for Stripe Connect, Payrix, and Jaris
- [x] Status tags use color coding:
  - Green = Active
  - Red = Unconfigured or Requirements
  - Orange = Pending
- [x] Merchant names are left-fixed when scrolling horizontally
- [x] Plan names are clickable links (styling only, navigation TBD)
- [x] Labels render as individual tags (comma-separated)
- [x] Table includes pagination with page size selector
- [x] Table shows total merchant count
- [x] Table is responsive with horizontal scroll for smaller screens

### Technical Notes
- Use Ant Design Table component
- Implement sticky header
- Mock data structure should support all connection types
- Minimum width: 1200px with scroll

### Definition of Done
- [x] Table renders all merchants with correct data
- [x] Color coding matches specification
- [x] Table is fully responsive
- [x] Pagination works correctly

---

## Ticket 2: Connection Drawer - Basic View

### User Story
As a user, I need to view detailed connection information when clicking on a connection status so I can understand the current state and configuration.

### Acceptance Criteria
- [x] Clicking any connection status tag opens a right-side drawer (650px width)
- [x] Drawer displays:
  - Connection type with branded icon/color
  - Current status tag with count badge (if Requirements status)
  - Merchant account (if configured)
  - API key (masked, showing last 4 digits if configured)
  - Onboarding date
- [x] Merchant details section is collapsible (collapsed by default)
- [x] Merchant details include: Plan (clickable), External ID, Labels
- [x] "View full merchant details" link navigates to merchant detail page
- [x] Drawer header shows "Merchant Connection" title
- [x] Drawer can be closed via X button or clicking outside (when no edits)

### Technical Notes
- Use Ant Design Drawer component
- Drawer placement: right
- Implement controlled component pattern
- Pass merchant + connection data as props

### Definition of Done
- [x] Drawer opens/closes correctly
- [x] All data displays accurately
- [x] Collapsible sections work
- [x] Navigation links are functional

---

## Ticket 3: Admin Mode & Status Management

### User Story
As an admin, I need to manually change connection statuses and reset connections so I can manage merchant configurations and troubleshoot issues.

### Acceptance Criteria
- [x] Toggle switch in header to enable Admin Mode
- [x] Admin Mode shows crown icon, User Mode shows user icon
- [x] In Admin Mode, status tag in drawer is clickable
- [x] Clicking status opens "Change Status" modal with dropdown:
  - Active
  - Unconfigured
  - Pending
  - Requirements
- [x] Three-dot menu appears in drawer header (Admin Mode only) with options:
  - Change Status
  - Reset Connection
- [x] "Reset Connection" shows confirmation modal explaining:
  - Sets status to Unconfigured
  - Clears all credentials
  - Removes connection-specific data
  - Cannot be undone
- [x] Status changes are immediate with success message
- [x] Table updates in real-time after status/reset changes

### Technical Notes
- Use React state for mode toggle
- Implement Dropdown menu for admin actions
- Use Modal for confirmations
- Show loading states during save operations
- Prevent modal close during save

### Definition of Done
- [x] Mode toggle works correctly
- [x] Only admins see privileged actions
- [x] Status changes persist
- [x] Reset connection clears all data
- [x] Confirmation modals prevent accidental changes

---

## Ticket 4: Credential Configuration - Inline Editing

### User Story
As a user, I need to configure connection credentials directly in the drawer so I can activate merchant connections without losing context.

### Acceptance Criteria
- [x] "Configure Credentials" button appears when credentials are missing (primary purple button)
- [x] "Edit Credentials" button appears when credentials exist (secondary button)
- [x] Clicking button switches to inline edit mode
- [x] Edit mode shows:
  - Merchant Account input field
  - API Key password input field
  - "Save Changes" button (primary, shows "Verifying..." during save)
  - "Cancel" button
- [x] Info message: "All credential fields will be verified as a set before saving"
- [x] Cancel with unsaved changes shows confirmation dialog
- [x] Save performs validation:
  - Both fields required
  - Credentials verified as a set (API call simulation)
  - Shows error message if validation fails
- [x] Successful save:
  - Shows success message
  - Exits edit mode
  - Updates status if applicable:
    - Unconfigured → Active
    - Requirements → Pending
- [x] Error display appears above credential fields in red box
- [x] API key always requires re-entry for security (never pre-filled)

### Technical Notes
- Implement view/edit mode toggle with local state
- Use controlled inputs for credential fields
- Simulate API call with 800ms delay
- Test validation: use "invalid" in any field to trigger failure
- Display loading spinner during verification

### Definition of Done
- [x] Inline editing works without modal
- [x] Validation catches empty/invalid credentials
- [x] Status transitions correctly after save
- [x] Unsaved changes warning works
- [x] Error states are clear and actionable

---

## Ticket 5: Managed Connections (Jaris)

### User Story
As a user, I need to understand that some connections (Jaris) are managed automatically so I don't attempt to configure credentials manually.

### Acceptance Criteria
- [x] Jaris connection data includes `isManaged: true` flag
- [x] Managed connections show green info box instead of credential fields:
  - "✓ Managed Connection" header
  - Explanation text about automatic credential assignment
  - Additional message if status is Unconfigured
- [x] No "Configure/Edit Credentials" button for managed connections
- [x] No credential fields displayed
- [x] Managed connections still show status and can change status (Admin Mode)

### Technical Notes
- Add `isManaged` boolean to connection data structure
- Conditional rendering based on flag
- Green theme: background #f6ffed, border #b7eb8f, text #389e0d
- Jaris uses green branding (#10b981)

### Definition of Done
- [x] Jaris connections show managed message
- [x] No credential configuration options appear
- [x] Status management still works for admins
- [x] Info box clearly explains managed nature

---

## Ticket 6: Onboarding Requirements - API Integration

### User Story
As a user, I need to see which onboarding requirements are missing so I can complete merchant setup or understand why a connection is not active.

### Acceptance Criteria
- [x] Requirements card appears when status = "Requirements" AND missingRequiredData exists
- [x] Card displays:
  - Blue info icon and "Onboarding Requirements" header
  - Overall progress bar with "X of Y complete (Z%)"
  - Instructions: "Complete the information below to activate this connection"
  - Collapsed accordions for each category (first incomplete opens by default)
  - "View onboarding data →" link at bottom
- [x] Requirements are grouped into categories:
  - Business Information
  - Owner Information
  - Banking Information
  - Connection Requirements
- [x] Each category accordion shows:
  - Category label (left) with colored status dot
  - Progress text: "X of Y complete (Z%)" (right)
  - Progress bar showing completion percentage
- [x] API structure:
  ```javascript
  {
    missingRequiredData: [
      "website",
      "owners[0].firstName",
      "owners[1].firstName",
      "banking[0].routing",
      "connectionSpecificRequirements.tosVersion"
    ],
    completedRequiredData: [
      "legalBusinessName",
      "owners[0].email",
      "banking[0].accountType"
    ],
    missingCounts: {
      businessInformation: 15,
      owners: 30,
      banking: 8,
      connectionSpecificRequirements: 5
    }
  }
  ```
- [x] Parse array notation: `owners[0]` indicates Owner 1, `owners[1]` indicates Owner 2
- [x] Field names converted from camelCase to Title Case with spaces

### Technical Notes
- Use regex to parse array indices: `/owners\[(\d+)\]\.(.*)/`
- Group fields by category and entity index
- Format field names: `firstName` → "First Name"
- Nested paths use arrow separator: `address.city` → "Address > City"
- Only show categories with data (missing or completed)
- Use Ant Design Collapse component with ghost style
- Process both missing and completed arrays

### Definition of Done
- [x] Requirements card only shows for Requirements status
- [x] Grouping logic correctly handles multiple owners/banks
- [x] Field names are human-readable
- [x] Counts are accurate
- [x] Accordions work correctly
- [x] Progress bars display correctly

---

## Ticket 7: Requirements Display - Multi-Entity Support

### User Story
As a user, I need to see which specific owners and bank accounts need information so I can identify exactly what data is missing for each entity.

### Acceptance Criteria
- [x] Owner Information section supports multiple owners:
  - "Owner 1:", "Owner 2:", etc. as sub-headers
  - Fields listed under each owner
- [x] Banking Information section supports multiple bank accounts:
  - "Bank Account 1:", "Bank Account 2:", etc. as sub-headers
  - Fields listed under each bank
- [x] Business Information and Connection Requirements show simple bullet lists
- [x] Opened accordion displays:
  - Bold entity labels (Owner X, Bank Account X)
  - Missing items first (red with CloseCircleOutlined icon, bold text)
  - Completed items below (green with CheckCircleOutlined icon, strikethrough, subtle)
  - Visual separator with toggle button between missing and completed
- [x] Completed items collapsed by default for incomplete sections
- [x] Completed items visible by default for 100% complete sections

### Technical Notes
- Detect multi-entity via array notation in field names
- Store entities in dictionary grouped by index
- Sort entity indices numerically
- Simple categories use flat array with missing/completed properties
- Multi-entity categories use array of objects with `owner`/`bank` and `missing`/`completed` arrays
- Use Ant Design icons: CheckCircleOutlined, CloseCircleOutlined

### Definition of Done
- [x] Multiple owners display separately
- [x] Multiple banks display separately
- [x] Counts match total missing/completed fields
- [x] Formatting is clean and scannable
- [x] Visual hierarchy is clear (missing items prominent)
- [x] Toggle for showing/hiding completed items works

---

## Ticket 8: Requirements Status Badge & Contextual Messaging

### User Story
As a user, I need to see at a glance how many requirements are missing so I can prioritize which merchants need attention.

### Acceptance Criteria
- [x] Status tag shows count badge when status = "Requirements" AND count > 0:
  - White background circle
  - Red text and border
  - Displays total count of missingRequiredData.length
  - Positioned to right of status text with margin
- [x] Badge appears in both:
  - Table connection status tags
  - Drawer connection status tag
- [x] When credentials are not configured, show contextual blue info box:
  - Requirements status: "💡 Complete the onboarding or configure the [connection type] credentials to activate this connection"
  - Other statuses: "💡 Configure the [connection type] credentials below to activate this connection"
- [x] Info box uses blue theme: background #e6f7ff, border #91d5ff, text #0050b3
- [x] Message makes it clear that onboarding OR credentials are alternative paths

### Technical Notes
- Badge style: 11px bold font, 0-5px padding, 10px border radius
- Calculate count from missingRequiredData array length
- Conditional message based on status
- Use connection type name dynamically in message

### Definition of Done
- [x] Badge appears in correct locations
- [x] Count is accurate
- [x] Contextual messaging is clear
- [x] Users understand their options

---

## Ticket 9: Requirements UX Enhancements

### User Story
As a user, I need clear visual indicators and controls so I can quickly understand requirements status and focus on what needs attention.

### Acceptance Criteria
- [x] Visual status indicators on accordion headers:
  - 🔴 Red dot = 0% complete (not started)
  - 🟡 Yellow dot = 1-99% complete (in progress)
  - 🟢 Green dot = 100% complete
- [x] Progress bars change color to match status:
  - Red for 0%
  - Yellow for 1-99%
  - Green for 100%
- [x] Progress bars are thicker (6px) for better visibility
- [x] First incomplete section auto-expands by default
- [x] Completed items hidden by default with "Show/Hide completed items (X)" toggle
- [x] Visual separator between missing and completed sections
- [x] Better iconography using Ant Design icons:
  - CloseCircleOutlined for missing items (red, 14px)
  - CheckCircleOutlined for completed items (green, 12px)
- [x] Missing items styled prominently:
  - Red color (#ff4d4f)
  - Bold font weight (500)
  - 13px font size
- [x] Completed items styled subtly:
  - Green color (#52c41a)
  - Strikethrough text
  - 60% opacity
  - 12px font size
- [x] Clean accordion headers without busy badges
- [x] Status communicated through colored dots and progress bars

### Technical Notes
- Use state to track show/hide toggle per category
- Calculate progress percentage: (completed / total) × 100
- Use inline styles for colored status dots (8px circles)
- Auto-expand logic: find first category where completed < total
- Separator includes button with onClick that stops propagation
- Icons from @ant-design/icons

### Definition of Done
- [x] All three status colors display correctly
- [x] Progress bars are clearly visible
- [x] Auto-expand works on drawer open
- [x] Toggle show/hide works for each category independently
- [x] Visual hierarchy guides user to missing items
- [x] Icons are crisp and properly sized
- [x] Interface is clean and not cluttered

---

## Ticket 10: UI/UX Polish & Theming

### User Story
As a user, I need a polished, professional interface with consistent branding and smooth interactions so the application feels high-quality.

### Acceptance Criteria
- [x] Purple primary theme (#4013be) used consistently:
  - Header background
  - Primary buttons
  - Links and accents
  - Titles and headings
- [x] Connection type branding:
  - Stripe Connect: Purple (#635BFF)
  - Payrix: Blue (#00A3E0)
  - Jaris: Green (#10b981)
- [x] Interactive elements have hover states:
  - Status tags show opacity change (admin mode only)
  - Links show underline on hover
  - Buttons show subtle effects
  - Merchant details card highlights on hover
- [x] Loading states:
  - Buttons show spinner and "Verifying..." text
  - Disable interactions during saves
  - Modal close is prevented during operations
- [x] Smooth transitions:
  - Accordion expand/collapse
  - Merchant details arrow rotation (90deg)
  - Hover effects (0.2s transition)
- [x] Consistent spacing and padding throughout
- [x] Card-based design with subtle shadows and borders

### Technical Notes
- Define THEME constants object
- Use Ant Design theme customization
- Implement hover states with inline styles
- Loading states control button disabled/text
- Consistent 8px spacing grid

### Definition of Done
- [x] Interface looks polished and professional
- [x] All interactive elements have feedback
- [x] Loading states prevent user errors
- [x] Transitions are smooth
- [x] Branding is consistent

---

## Ticket 11: Navigation & Routing

### User Story
As a user, I need to navigate between merchants list and detailed merchant views so I can access deeper information when needed.

### Acceptance Criteria
- [x] Application uses React Router v6
- [x] Routes:
  - `/` - Main merchants table
  - `/merchant/:merchantKey/:connectionType` - Merchant detail page
- [x] "View full merchant details →" link in drawer navigates to detail page
- [x] Navigation preserves merchant and connection context
- [x] Browser back button returns to merchants list
- [x] Drawer closes before navigation
- [x] URL parameters passed correctly to detail page

### Technical Notes
- Use useNavigate hook from react-router-dom
- Pass navigate function as prop to drawer
- Build URL with merchantKey and connectionTypeKey
- Detail page receives merchants array as prop
- Detail page extracts merchant from URL params

### Definition of Done
- [x] Routes are configured correctly
- [x] Navigation works without errors
- [x] Context is preserved
- [x] Back button works
- [x] URLs are clean and semantic

---

## Ticket 12: Sidebar & Layout

### User Story
As a user, I need a consistent layout with navigation options so I can access different sections of the application.

### Acceptance Criteria
- [x] Sticky header with:
  - "Merchant Connections" title
  - Mode toggle switch with icon
  - User avatar in top right
- [x] Left sidebar (200px) with menu items:
  - Home
  - Merchants (selected by default)
  - Reports
  - Settings
- [x] Sidebar footer shows "Testing Guide" with:
  - Instructions for validation failure simulation
  - Status transition documentation
  - Small, non-intrusive formatting
- [x] Main content area with light gray background (#f5f5f5)
- [x] Content cards with white background and padding
- [x] Layout is full-height (100vh)
- [x] Header stays sticky on scroll

### Technical Notes
- Use Ant Design Layout (Header, Sider, Content)
- Header z-index: 1000 for sticky positioning
- Menu items use icons from @ant-design/icons
- Testing guide: 11-13px font, gray colors, border top separator

### Definition of Done
- [x] Layout is stable and doesn't shift
- [x] Sidebar navigation is functional
- [x] Header remains sticky
- [x] Testing guide is helpful but subtle
- [x] Responsive to window height

---

## Ticket 13: Mock Data & State Management

### User Story
As a developer, I need realistic mock data and proper state management so I can test all scenarios and user flows.

### Acceptance Criteria
- [x] Mock data includes 6 merchants with variety:
  - Different statuses across connections
  - One merchant with Requirements status and full missingRequiredData
  - One merchant demonstrating all status states (0%, in-progress, 100%)
  - Mix of Active, Pending, Unconfigured connections
  - Various plans (Enterprise, Professional, Starter)
  - Different label combinations
- [x] State management:
  - Merchants array in component state
  - Selected connection tracked for drawer
  - Drawer open/closed state
  - Admin mode toggle state
  - Edit mode state (drawer)
  - Show/hide completed items state (per category)
- [x] CRUD operations:
  - Update connection credentials
  - Change connection status
  - Reset connection
- [x] Changes reflect immediately in table
- [x] Realistic data constraints:
  - Active connections have credentials
  - Pending connections have credentials
  - Requirements connections have no credentials (unless partial)
  - Unconfigured connections have no credentials
  - Managed connections don't show credentials
- [x] Requirements data includes both missing and completed arrays
- [x] Mock data demonstrates:
  - 0% complete section (all red)
  - 50% in-progress section (yellow)
  - 100% complete section (all green)

### Technical Notes
- Use useState for all state management
- Implement updateConnectionData function
- Map over merchants array for updates
- Preserve immutability
- Success messages use Ant Design message component
- completedRequiredData array mirrors missingRequiredData structure

### Definition of Done
- [x] All scenarios are testable
- [x] State updates work correctly
- [x] Table reflects changes
- [x] Data constraints are realistic
- [x] No console errors
- [x] Engineers can see all status states in one merchant

---

## Ticket 14: Error Handling & Validation

### User Story
As a user, I need clear error messages and validation so I understand what went wrong and how to fix it.

### Acceptance Criteria
- [x] Credential validation errors:
  - "All credential fields are required" if any field empty
  - "Credential verification failed. The provided credential set is invalid..." for invalid credentials
  - Error box appears above credential fields in red theme
  - Error icon accompanies message
- [x] Test scenario: Use word "invalid" in any credential field to trigger failure
- [x] Form validation:
  - Required fields marked
  - Validation runs on save, not on blur
  - Clear error messaging
- [x] API simulation:
  - 800ms delay for credential save
  - 500ms delay for status change
  - Loading states during operations
- [x] Success messages:
  - "Credentials verified and saved successfully"
  - "Status changed successfully"
  - "Connection reset successfully"
- [x] Error persists until user takes action (doesn't auto-dismiss)
- [x] Loading states prevent duplicate submissions

### Technical Notes
- Use Ant Design message component for toasts
- Error box: background #fff2f0, border #ffccc7, text #cf1322
- Disable buttons during loading
- Clear errors on edit mode exit
- setTimeout for API simulation

### Definition of Done
- [x] Validation catches all error cases
- [x] Error messages are clear and actionable
- [x] Success feedback is immediate
- [x] Loading states prevent issues
- [x] Test scenario works reliably

---

## Cross-Cutting Concerns

### Accessibility
- [ ] Keyboard navigation works throughout
- [ ] Color contrast meets WCAG AA standards
- [ ] Focus indicators are visible
- [ ] Screen reader friendly labels
- [ ] Modal traps focus appropriately

### Performance
- [x] Table renders efficiently with 100+ merchants
- [x] Drawer opens without lag
- [x] No unnecessary re-renders
- [x] Optimized re-renders on state changes

### Browser Support
- [x] Chrome (latest)
- [x] Firefox (latest)
- [x] Safari (latest)
- [x] Edge (latest)

### Responsive Design
- [x] Table scrolls horizontally on smaller screens
- [x] Drawer scales to mobile (full width on phones)
- [ ] Touch targets are appropriately sized
- [x] Layout adapts to tablet and desktop

---

## Future Enhancements (Out of Scope)

### Priority 1: High Impact
- [ ] **Success Celebration** - Green banner/subtle animation when category reaches 100%
- [ ] **Complete Requirements CTA Button** - Primary button linking to onboarding flow
- [ ] **Contextual Help Tooltips** - Info icons explaining complex field requirements

### Priority 2: Medium Impact
- [ ] **Overall Progress Animation** - Smooth transitions when progress updates
- [ ] **Collapse 100% Complete Sections** - Auto-collapse finished categories
- [ ] **"Expand All" / "Collapse All" Toggle** - Quick controls for power users

### Priority 3: Lower Priority Polish
- [ ] **Search/Filter Requirements** - Search box to filter specific fields
- [ ] **Print/Export View** - Generate PDF or printable checklist
- [ ] **Last Updated Timestamps** - Show when categories were last updated
- [ ] **Mobile Responsive Enhancements** - Stack progress vertically, larger touch targets
- [ ] Real API integration with backend
- [ ] Bulk operations (multi-select merchants)
- [ ] Filtering and search functionality
- [ ] Export merchant data
- [ ] Connection health monitoring
- [ ] Webhook configuration
- [ ] Audit logs for changes
- [ ] User permissions and roles
- [ ] Email notifications for status changes
- [ ] Integration testing suite
- [ ] Connection testing/validation tool
- [ ] Requirements form to directly edit missing data

---

## Implementation Status

### ✅ Completed
- All 14 core tickets completed
- Requirements tracking with progress bars
- Visual status indicators (colored dots)
- Collapsible completed items
- Auto-expand first incomplete section
- Better iconography (Ant Design icons)
- Visual separators
- Mock data with all status states

### 🎯 Next Recommended Steps
1. Success celebration for 100% complete categories
2. Complete Requirements CTA button
3. Contextual help tooltips
4. Accessibility improvements
5. Mobile responsive enhancements
