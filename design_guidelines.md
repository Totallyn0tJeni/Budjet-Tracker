# Budget Tracker - Design Guidelines

## Brand Identity

**Purpose**: A stress-free budget tracker that makes managing money feel approachable and even delightful.

**Aesthetic Direction**: Soft & Playful - Think gentle pastels, rounded everything, and supportive illustrations that make budgeting feel less intimidating and more like self-care.

**Memorable Element**: Money represented through cute, abstract blob illustrations (not dollar signs or coins). Each budget category gets its own color-coded blob character.

## Navigation Architecture

**Root Navigation**: Tab Bar (4 tabs + floating action button)

**Tabs**:
1. **Overview** - Dashboard showing current month's financial snapshot
2. **Transactions** - List of all income/expense entries
3. **Budgets** - Category budgets and spending limits
4. **Profile** - User settings and preferences

**Floating Action Button**: Quick Add Transaction (positioned above tab bar, center)

**Additional Screens** (Modal/Stack):
- Add/Edit Transaction (modal)
- Add/Edit Budget (modal)
- Category Details (stack)
- Settings (stack from Profile)

## Screen-by-Screen Specifications

### Overview Screen
- **Purpose**: At-a-glance financial health for current month
- **Header**: Transparent, title "Overview", right button (calendar icon for month selector)
- **Layout**: Scrollable
- **Top Inset**: headerHeight + Spacing.xl
- **Bottom Inset**: tabBarHeight + Spacing.xl
- **Components**:
  - Month total card (large, rounded, shows income vs expenses with simple horizontal bar visualization)
  - "Top Categories" section (3 category cards showing spending breakdown)
  - Recent transactions list (last 5, with "See All" link to Transactions tab)
- **Empty State**: "Start tracking!" illustration (blob character with empty wallet) when no transactions exist

### Transactions Screen
- **Purpose**: View and manage all transactions
- **Header**: Transparent, title "Transactions", right button (filter icon)
- **Layout**: List (FlatList)
- **Top Inset**: headerHeight + Spacing.xl
- **Bottom Inset**: tabBarHeight + Spacing.xl
- **Components**:
  - Transaction list items (left: category icon/color, center: description & category name, right: amount with +/- indicator)
  - Swipeable delete action
  - Date section headers
- **Empty State**: "No transactions yet" illustration (blob character holding receipt)

### Budgets Screen
- **Purpose**: Set and monitor spending limits per category
- **Header**: Transparent, title "Budgets", right button (+ to add new budget)
- **Layout**: Scrollable
- **Top Inset**: headerHeight + Spacing.xl
- **Bottom Inset**: tabBarHeight + Spacing.xl
- **Components**:
  - Budget cards (show category, spent/limit, progress bar, percentage)
  - Color-coded by category
  - Tap to view category details
- **Empty State**: "Create your first budget" illustration (blob character with piggy bank)

### Add Transaction Modal
- **Purpose**: Quick entry for income/expense
- **Header**: Default modal header, left button (Cancel), right button (Save - disabled until valid)
- **Layout**: Scrollable form
- **Top Inset**: Spacing.xl
- **Bottom Inset**: insets.bottom + Spacing.xl
- **Components**:
  - Amount input (large, prominent)
  - Type toggle (Income/Expense)
  - Category picker
  - Description text input
  - Date picker (defaults to today)

### Profile Screen
- **Purpose**: User customization and app settings
- **Header**: Transparent, title "Profile"
- **Layout**: Scrollable
- **Top Inset**: headerHeight + Spacing.xl
- **Bottom Inset**: tabBarHeight + Spacing.xl
- **Components**:
  - Avatar (circular, customizable with preset blob character)
  - Display name field
  - Settings sections: Theme (light/dark), Currency, Notifications
  - Link to Settings screen

## Color Palette

- **Primary**: #FF9EC9 (soft pink - main accent)
- **Primary Light**: #FFD4E5 (pale pink - highlights)
- **Secondary**: #A7C7E7 (pastel blue - secondary actions)
- **Background**: #FFFBF5 (warm cream - main background)
- **Surface**: #FFFFFF (white - cards)
- **Text Primary**: #3D3D3D (charcoal - main text)
- **Text Secondary**: #8B8B8B (gray - labels)
- **Success**: #A8E6B4 (mint green - income)
- **Error**: #FFABAB (coral red - expense/alerts)
- **Border**: #F0EBE3 (soft beige - dividers)

## Typography

**Font**: Nunito (Google Font - rounded, friendly)

**Type Scale**:
- **Title Large**: 32px, Bold
- **Title**: 24px, Bold
- **Heading**: 18px, SemiBold
- **Body**: 16px, Regular
- **Caption**: 14px, Regular
- **Small**: 12px, Regular

## Visual Design

- **Corner Radius**: 20px for cards, 12px for buttons, 16px for inputs
- **Spacing Scale**: xs:4, sm:8, md:12, lg:16, xl:24, xxl:32
- **Card Shadow**: shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.08, shadowRadius: 8
- **FAB Shadow**: shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
- **Press States**: Scale to 0.97, opacity 0.7
- **Icons**: Feather icons from @expo/vector-icons

## Assets to Generate

1. **icon.png** - Blob character holding coins, pink/cream color scheme - WHERE USED: Device home screen
2. **splash-icon.png** - Simplified blob character - WHERE USED: Launch screen
3. **empty-transactions.png** - Blob character holding receipt with gentle smile - WHERE USED: Empty state on Transactions screen
4. **empty-budgets.png** - Blob character next to piggy bank - WHERE USED: Empty state on Budgets screen
5. **empty-overview.png** - Blob character with empty wallet, encouraging expression - WHERE USED: Empty state on Overview screen
6. **avatar-preset.png** - Customizable blob character avatar (pink) - WHERE USED: Profile screen default avatar

All illustrations should use soft pastels from the color palette, minimal linework, and rounded shapes to maintain the cutesy aesthetic.