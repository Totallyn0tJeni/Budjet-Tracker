# Budget Tracker

A friendly phone app for keeping track of spending and income, with soft pastel colours, rounded cards and gentle animations. It is built with React Native and Expo, so the same code runs on iPhone, Android and in a web browser.

Everything is saved on the device. There is no account to make and nothing is sent to a server.

## Screenshots

<p>
  <img src="docs/screenshots/overview.png" alt="Overview with this month's savings and the six-month chart" width="200">
  <img src="docs/screenshots/transactions.png" alt="Transactions grouped by day, with the import button at the top" width="200">
  <img src="docs/screenshots/import.png" alt="The Import from Your Bank screen" width="200">
  <img src="docs/screenshots/import-preview.png" alt="A preview of five transactions read from a bank file, with guessed categories" width="200">
</p>

The screenshots use made-up sample transactions.

## What it does

- **Overview:** this month's income, spending and savings at a glance, your top three spending categories and your most recent transactions.
- **Six-month chart:** income and spending side by side for each of the last six months. Tap a month to see its totals and how much you saved or overspent.
- **Transactions:** every transaction, grouped by day. Add one with the pink plus button.
- **Budgets:** set a monthly limit for a category, such as Food or Transport, and watch a progress bar fill as you spend.
- **Import from your bank:** bring in months of history at once from the spreadsheet file your bank's website lets you download.

## Importing from your bank

1. On your bank's or credit card's website, download your transactions as a spreadsheet file ending in `.csv`. Banks often call this "Download transactions" or "Export". If the file ends in `.xlsx`, open it in a spreadsheet app and save it as `.csv` first.
2. In the app, open the **Transactions** tab and tap **Import from a bank file** (it is also on the **Profile** tab).
3. Tap **Choose a File**, or paste the file's text into the box instead.
4. Check the preview, then tap **Import**.

The reader is built to handle the different ways banks lay out these files:

- It finds the date, description and amount columns by their names, including files with separate withdrawal and deposit columns, files with a debit or credit column, and files with a few lines of account details above the table.
- Files with no header row at all, such as the Toronto-Dominion Bank's, are worked out from what each column holds.
- Dates can be written as 2026-12-25, 12/25/2026, 25/12/2026, Dec 25, 2026 or 25-Dec-2026. When a file's dates could be read either way, it looks for a day above 12 to decide whether the month or the day comes first.
- Amounts can include dollar signs, thousands separators and brackets or a trailing minus sign for money going out.
- Each transaction gets a category guessed from its description, such as Tim Hortons under Food or Presto under Transport. Anything without a match goes under Other.
- Transactions already in the app are skipped, so importing the same file twice doesn't double anything.
- Some credit card files show purchases as positive numbers. If spending shows up as income in the preview, tap **Swap them**.

## Running it yourself

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
npm install
npx expo start
```

Then:

- Press `w` to open it in your web browser.
- Or install the **Expo Go** app on your phone and scan the code shown in the terminal. Your phone and computer need to be on the same Wi-Fi network.

The `expo:dev` script in `package.json` is set up for Replit and isn't needed on your own computer.

### Checks

```bash
npm test
```

This runs the checks for the bank file reader and the monthly totals in `scripts/bankImport.test.ts`, using sample files laid out like real banks' files.

## How it's built

| Part             | What it uses                                                                                   |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| App              | React Native 0.81 with Expo 54 and TypeScript                                                  |
| Screens and tabs | React Navigation (bottom tabs, with pop-up screens for adding and importing)                   |
| Saving data      | AsyncStorage, which keeps everything on the device                                             |
| Chart            | Built from plain React Native views, so it needs no chart library                              |
| Picking files    | Expo Document Picker and Expo File System                                                      |
| Look and feel    | Nunito font, Expo Linear Gradient, Reanimated animations and Expo Haptics for small vibrations |

The `server` and `shared` folders hold an Express server and a database outline that came with the Replit starter. The app doesn't use them yet.

### Where things are

```
client/
  screens/      One file per screen: Overview, Transactions, Budgets, Profile,
                Add Transaction, New Budget and Import from Your Bank
  components/   Cards, buttons, the monthly chart and other shared pieces
  lib/
    storage.ts     Saving and loading transactions and budgets
    monthly.ts     Totals for the six-month chart
    bankImport.ts  Reading bank spreadsheet files
  navigation/   The tabs and screen stacks
  constants/    Colours, spacing and text sizes
  types/        The shapes of a transaction, a budget and a category
scripts/
  bankImport.test.ts  Checks for the import and the chart totals
```

## Ideas for later

- Edit a transaction's category after importing it.
- Sync across devices with an optional sign-in.
- A chart of spending by category for each month.
