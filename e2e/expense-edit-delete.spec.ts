import {
  addExpense,
  createGroup,
  expectBalance,
  EXPENSES_URL,
  openExpense,
  openTab,
  paidForRow,
  uniqueSuffix,
} from './app'
import { expect, test } from './fixtures'
import { fillStable, money, setChecked } from './ui'

test('edits an expense and recomputes balances', async ({ page }) => {
  const groupId = await createGroup(page, {
    name: `E2E Edit ${uniqueSuffix()}`,
    participants: ['Alice', 'Bob', 'Carol'],
  })

  await addExpense(page, groupId, {
    title: 'Groceries',
    amount: '60',
    paidBy: 'Alice',
  })

  await openExpense(page, 'Groceries')

  // The form must arrive pre-filled with what we created.
  await expect(page.locator('input[name="title"]')).toHaveValue('Groceries')
  await expect(page.locator('input[name="amount"]')).toHaveValue(/^60/)
  await expect(page.getByTestId('paid-by')).toContainText('Alice')
  for (const name of ['Alice', 'Bob', 'Carol']) {
    await expect(paidForRow(page, name).getByRole('checkbox')).toHaveAttribute(
      'aria-checked',
      'true',
    )
  }

  await fillStable(page.locator('input[name="title"]'), 'Groceries and wine')
  await fillStable(page.locator('input[name="amount"]'), '90')
  await setChecked(paidForRow(page, 'Carol').getByRole('checkbox'), false)

  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await page.waitForURL(EXPENSES_URL, { timeout: 30_000 })

  const card = page
    .getByTestId('expense-card')
    .filter({ hasText: 'Groceries and wine' })
  await expect(card).toContainText(money(90))
  await expect(card).toContainText('Paid by Alice for Alice, Bob')

  // 90 split between Alice and Bob only.
  await openTab(page, 'Balances')
  await expectBalance(page, 'Alice', 45)
  await expectBalance(page, 'Bob', -45)
  await expectBalance(page, 'Carol', 0)
})

test('deletes an expense and clears the balances', async ({ page }) => {
  const groupId = await createGroup(page, {
    name: `E2E Delete ${uniqueSuffix()}`,
    participants: ['Alice', 'Bob', 'Carol'],
  })

  await addExpense(page, groupId, {
    title: 'Museum',
    amount: '60',
    paidBy: 'Alice',
  })

  await openTab(page, 'Balances')
  await expectBalance(page, 'Alice', 40)

  await openTab(page, 'Expenses')
  await openExpense(page, 'Museum')

  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Delete this expense?')
  await dialog.getByRole('button', { name: 'Yes', exact: true }).click()

  await page.waitForURL(EXPENSES_URL, { timeout: 30_000 })
  await expect(page.getByTestId('expense-card')).toHaveCount(0)
  await expect(page.getByText(/doesn.t contain any expense yet/)).toBeVisible()

  await openTab(page, 'Balances')
  await expectBalance(page, 'Alice', 0)
  await expectBalance(page, 'Bob', 0)
  await expectBalance(page, 'Carol', 0)
  await expect(page.getByText(/doesn.t need any reimbursement/)).toBeVisible()
})

test('closing a group disables expense actions until it is reopened', async ({
  page,
}) => {
  const groupId = await createGroup(page, {
    name: `E2E Closed ${uniqueSuffix()}`,
    participants: ['Alice', 'Bob'],
  })

  await addExpense(page, groupId, {
    title: 'Closed group expense',
    amount: '24',
    paidBy: 'Alice',
  })

  const expenseCard = page
    .getByTestId('expense-card')
    .filter({ hasText: 'Closed group expense' })
  const expenseId = await expenseCard.getAttribute('data-expense-id')
  if (!expenseId) throw new Error('Could not read the expense id')

  await page.getByTestId('toggle-group-closed').click()
  await expect(page.getByTestId('closed-group-banner')).toContainText(
    'Group is closed',
  )
  await expect(page.getByTestId('toggle-group-closed')).toHaveText(
    'Reopen group',
  )
  await expect(page.getByTestId('create-expense-button')).toBeDisabled()

  const receiptButton = page.getByTestId('create-from-receipt-button')
  if (await receiptButton.count()) await expect(receiptButton).toBeDisabled()

  await expenseCard.click()
  await expect(page).toHaveURL(EXPENSES_URL)

  await page.goto(`/groups/${groupId}/expenses/create`)
  await expect(
    page.getByRole('button', { name: 'Create', exact: true }),
  ).toBeDisabled()
  await expect(page.getByTestId('expense-fields')).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  await expect(page.getByTestId('expense-fields')).toHaveAttribute('inert', '')

  await page.goto(`/groups/${groupId}/expenses/${expenseId}/edit`)
  await expect(
    page.getByRole('button', { name: 'Save', exact: true }),
  ).toBeDisabled()
  await expect(
    page.getByRole('button', { name: 'Delete', exact: true }),
  ).toBeDisabled()

  await page.getByTestId('toggle-group-closed').click()
  await expect(page.getByTestId('closed-group-banner')).toHaveCount(0)
  await expect(page.getByTestId('toggle-group-closed')).toHaveText(
    'Close group',
  )
  await page.goto(`/groups/${groupId}/expenses`)
  await expect(page.getByTestId('create-expense-button')).toBeEnabled()
  await expenseCard.click()
  await expect(page).toHaveURL(/\/expenses\/[^/]+\/edit$/)
})
