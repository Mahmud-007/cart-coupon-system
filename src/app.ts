import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';
import { CartController, CouponController } from './controllers';

const app = express();
app.use(express.json());

// Swagger
const swaggerDocument = YAML.load(path.join(__dirname, 'docs', 'swagger.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes
app.post('/cart', CartController.createCart);
app.get('/cart/:id', CartController.getCart);
app.post('/cart/:id/items', CartController.addItem);
app.put('/cart/:id/items/:productId', CartController.updateItem);
app.delete('/cart/:id/items/:productId', CartController.removeItem);
app.post('/cart/:id/coupons', CartController.applyCoupon);

app.post('/coupons', CouponController.createCoupon);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Swagger docs at http://localhost:${PORT}/api-docs`);
});

export default app;
