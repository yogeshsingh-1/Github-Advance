// Parent and child routing
const router = Router(); //Parent Router
const selfInvoiceRouter = Router(); //Child Router

router.use("/purchaseself", selfInvoiceRouter);

selfInvoiceRouter
  .route("/invoice")
  .post((req, res) => addSelfInvoice(req, res))
  .put((req, res) => updateSelfInvoice(req, res));
