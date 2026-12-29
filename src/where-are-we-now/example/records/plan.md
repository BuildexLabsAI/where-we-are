# Bread Club: the plan

Bread Club is an invented bakery. A customer orders bread for the week, and a bag comes to the door every Friday.

The finished pipeline: order, payment, bake list, baking, delivery, next order. Software does the counting: the bake
list, the routes and the next order. A person does the baking.

It is built as three jobs: the shop, the bake list and the deliveries.

## Three phases

1. One street, from order to door.
2. The missing parts, one at a time: real payments, routes, next order.
3. A month without help: four weeks in a row, and nobody repairs anything by hand.

## Eighteen steps

`build` = building, `check` = a check or a permission.

1. build: orders from one street only
2. build: payment with test cards for a whole week
3. build: bag labels from the bake list
4. build: a route for one street
5. check: the baker accepts the oven times
6. build: a message when the bag is at the door
7. build: a rehearsal with test money
8. check: release 1, the trial street
9. build: accounts
10. build: receipts
11. check: the bookkeeper accepts the receipts
12. build: real cards
13. check: release 2, real payments
14. build: routes that draw themselves
15. build: pausing a week
16. check: food safety papers for the whole town
17. build: the next order repeats itself
18. check: release 3, the whole town

## Needed from the owner

- One street for the trial.
- One price for the weekly bag.
