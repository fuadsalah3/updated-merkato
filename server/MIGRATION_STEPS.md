# 🚀 MongoDB to Supabase Migration Guide

## ⚠️ IMPORTANT: Follow these steps in order!

---

## Step 1: Create Supabase Tables (REQUIRED - DO THIS FIRST!)

1. **Open Supabase SQL Editor**
   - Go to: https://supabase.com/dashboard/project/ylbfsroncsyrsryhlcls/sql
   - Click "New Query"

2. **Copy and paste the entire SQL from this file:**
   - File: `config/database.sql`
   - Or copy the SQL below:

3. **Click "Run" to execute the SQL**

4. **Verify tables were created:**
   - Go to: https://supabase.com/dashboard/project/ylbfsroncsyrsryhlcls/editor
   - You should see 7 tables: users, products, orders, order_items, reviews, coupons, subscribers

---

## Step 2: Test Supabase Connection

Run this command to verify connection:

```bash
node test-supabase.js
```

You should see:
```
✅ users: Connected (0 records)
✅ products: Connected (0 records)
✅ orders: Connected (0 records)
✅ order_items: Connected (0 records)
✅ reviews: Connected (0 records)
✅ coupons: Connected (0 records)
✅ subscribers: Connected (0 records)
```

---

## Step 3: Migrate Data from MongoDB to Supabase

Run the migration script:

```bash
node scripts/migrate-to-supabase.js
```

This will:
- ✅ Export all data from MongoDB to JSON files
- ✅ Transform MongoDB ObjectIDs to UUIDs
- ✅ Import all data to Supabase
- ✅ Create ID mapping file
- ✅ Verify data integrity

**Expected Output:**
```
✓ Exported 7 users
✓ Exported 51 products
✓ Exported 51 orders
✓ Migrated 7 users
✓ Migrated 51 products
✓ Migrated 51 orders
...
```

---

## Step 4: Update Backend to Use Supabase

The following controllers have been migrated:
- ✅ `controllers/authController.js` - User authentication
- ✅ `controllers/productController.js` - Product CRUD
- ✅ `controllers/orderController.js` - Order management
- ✅ `controllers/reviewController.js` - Review system
- ✅ `middleware/auth.js` - JWT authentication
- ⚠️ `controllers/couponController.js` - Partially migrated
- ⚠️ `controllers/subscriberController.js` - Needs migration
- ⚠️ `controllers/paymentController.js` - Needs migration

---

## Step 5: Remove MongoDB Dependencies (AFTER TESTING!)

**⚠️ Only do this after confirming everything works!**

1. Stop the server if running
2. Delete MongoDB models:
   ```bash
   Remove-Item -Recurse -Force models/
   ```

3. Remove MongoDB connection config:
   ```bash
   Remove-Item config/db.js
   ```

4. Uninstall Mongoose:
   ```bash
   npm uninstall mongoose
   ```

5. Remove MongoDB connection from `index.js`:
   - Delete: `import connectDB from './config/db.js';`
   - Delete: `await connectDB();`

---

## Step 6: Update index.js to Remove MongoDB

In `index.js`, remove these lines:

```javascript
// DELETE THIS:
import connectDB from './config/db.js';

// DELETE THIS from start() function:
await connectDB();
```

---

## Step 7: Test the Application

1. **Start the backend:**
   ```bash
   npm start
   ```

2. **Test authentication:**
   - Register new user: POST http://localhost:5000/api/auth/register
   - Login: POST http://localhost:5000/api/auth/login
   - Get profile: GET http://localhost:5000/api/auth/me

3. **Test products:**
   - Get all products: GET http://localhost:5000/api/products
   - Get single product: GET http://localhost:5000/api/products/:id

4. **Test orders:**
   - Create order: POST http://localhost:5000/api/orders
   - Get orders: GET http://localhost:5000/api/orders

5. **Test reviews:**
   - Create review: POST http://localhost:5000/api/reviews
   - Get reviews: GET http://localhost:5000/api/reviews/product/:productId

---

## Step 8: Update Frontend for Network Testing (Optional)

If you want friends to test remotely:

1. **Update backend CORS** (`index.js`):
   ```javascript
   app.use(cors({
     origin: [
       'http://localhost:3000',
       'http://10.143.90.98:3000',
       /^https?:\/\/.+\.vercel\.app$/
     ],
     credentials: true,
   }));
   ```

2. **Update Socket.IO CORS** (same file):
   ```javascript
   const io = new Server(httpServer, {
     cors: {
       origin: [
         'http://localhost:3000',
         'http://10.143.90.98:3000',
       ],
       credentials: true,
     },
   });
   ```

3. **Update frontend API URL** (`updated-merkato/src/services/api.js`):
   ```javascript
   const hostname = window.location.hostname;
   const API_URL = hostname === 'localhost' 
     ? 'http://localhost:5000' 
     : 'http://10.143.90.98:5000';
   ```

4. **Update Socket.IO URL** (`updated-merkato/src/socket/SocketContext.jsx`):
   ```javascript
   const hostname = window.location.hostname;
   const SOCKET_URL = hostname === 'localhost' 
     ? 'http://localhost:5000' 
     : 'http://10.143.90.98:5000';
   ```

---

## Troubleshooting

### Tables not found error
**Problem:** Migration script shows "Could not find the table 'public.users'"
**Solution:** You haven't run the SQL schema in Supabase dashboard (Step 1)

### Connection refused
**Problem:** Cannot connect to Supabase
**Solution:** 
- Check `.env` has correct `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
- Verify you have internet connection
- Check Supabase project is not paused

### Duplicate key error during migration
**Problem:** Migration fails with duplicate key error
**Solution:**
- Clear Supabase tables in dashboard
- Re-run migration script

### Products not showing in frontend
**Problem:** Frontend loads but no products display
**Solution:**
- Check backend console for errors
- Verify migration completed successfully
- Test API endpoint directly: http://localhost:5000/api/products

---

## Rollback (If Something Goes Wrong)

1. **Keep MongoDB running** (don't stop it until migration is confirmed working)
2. **Keep backups** in `migration-data/` folder
3. **To rollback:** Just restart your server with MongoDB - the old code is still there until you delete it

---

## What's Different in Supabase vs MongoDB?

| Feature | MongoDB | Supabase PostgreSQL |
|---------|---------|---------------------|
| IDs | ObjectId (24 char hex) | UUID (36 char) |
| Timestamps | `createdAt`, `updatedAt` | `created_at`, `updated_at` |
| Nested objects | Direct support | JSONB columns |
| Arrays | Direct support | JSONB or separate tables |
| Queries | Mongoose methods | Supabase client methods |
| Relationships | References | Foreign keys |

---

## Files Modified

### Backend Files:
- ✅ `config/supabase.js` - NEW: Supabase client config
- ✅ `config/database.sql` - NEW: PostgreSQL schema
- ✅ `scripts/migrate-to-supabase.js` - NEW: Migration script
- ✅ `test-supabase.js` - NEW: Connection test
- ✅ `controllers/authController.js` - UPDATED: Uses Supabase
- ✅ `controllers/productController.js` - UPDATED: Uses Supabase
- ✅ `controllers/orderController.js` - UPDATED: Uses Supabase
- ✅ `controllers/reviewController.js` - UPDATED: Uses Supabase
- ✅ `middleware/auth.js` - UPDATED: Uses Supabase
- ⏳ `controllers/couponController.js` - TODO: Complete migration
- ⏳ `controllers/subscriberController.js` - TODO: Complete migration
- ⏳ `controllers/paymentController.js` - TODO: Update if needed

### Data Files:
- `migration-data/users.json` - Exported users
- `migration-data/products.json` - Exported products
- `migration-data/orders.json` - Exported orders
- `migration-data/reviews.json` - Exported reviews
- `migration-data/coupons.json` - Exported coupons
- `migration-data/subscribers.json` - Exported subscribers
- `migration-data/id-mapping.json` - MongoDB ID → UUID mapping

---

## Next Steps After Migration

1. ✅ Test all features thoroughly
2. ✅ Complete remaining controller migrations
3. ✅ Update payment controller for Chapa integration
4. ✅ Update network configuration for remote testing
5. ✅ Deploy to production (Vercel + Render)
6. ✅ Monitor Supabase dashboard for performance

---

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review backend console logs
3. Check Supabase dashboard logs
4. Verify all SQL functions and triggers are created

**Supabase Dashboard:** https://supabase.com/dashboard/project/ylbfsroncsyrsryhlcls
