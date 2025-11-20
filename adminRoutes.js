import express from 'express';
import { registerAdmin, loginAdmin, getUserById, getAllVendors, getVendorById, updateCouponStatus, deleteCoupon, createCouponByAdmin, createCategory, getCategories, updateCategory, deleteCategory, addBulkQuizzes, getAllQuizzes, addBulkFunFacts, getAllFunFacts, generateFunFacts, generateQuizzes, generateNews, getAllUsersWithCoupons, getCouponUsageHistory, getCouponRedemptionReport, getDashboardStats, savePrivacyPolicy, getPrivacyPolicy, updatePrivacyPolicy, deletePrivacyPolicy, updateUserById, deleteUserById, updateVendor, deleteVendor, getAllVendorDocuments, getAllNotifications, deleteNotificationById, getQuizQuestions, createSpinReward, setDailySpinLimit } from '../Controller/AdminController.js';
import { getAllUsers } from '../Controller/AdminController.js';
import { getAllCoupons } from '../Controller/AdminController.js';
import { getCouponHistory } from '../Controller/UserController.js';

const router = express.Router();

router.post('/register', registerAdmin);
router.post('/login', loginAdmin);
router.get('/getallusers', getAllUsers);
router.get('/getsingleuser/:userId', getUserById);
router.get('/getvendors', getAllVendors);
router.get('/getvendor/:id', getVendorById);
router.get('/getallcoupons', getAllCoupons);
router.put('/updatecouponstatus/:id', updateCouponStatus);  // PATCH for partial update
router.delete('/deletecoupon/:id', deleteCoupon);
router.post('/createcouponbyadmin', createCouponByAdmin);
router.post('/create-categories', createCategory);
router.get('/categories', getCategories);
router.put('/update-categories/:id', updateCategory);    // Update category by ID
router.delete('/delete-categories/:id', deleteCategory); // Delete category by ID
router.post('/add-bulkquizzes', addBulkQuizzes);
router.get('/getallquizes', getAllQuizzes);
router.post('/add-bulkfunfacts', addBulkFunFacts);
router.get('/getallfunfacts', getAllFunFacts);
router.get('/generate-funfacts', generateFunFacts);
router.get('/generate-quizzes', generateQuizzes);
router.get('/generate-news', generateNews);
router.get('/getalluserscoupons', getAllUsersWithCoupons);
router.get('/userusage-couponhistory', getCouponUsageHistory);
router.get('/userredeemedcouponhistory', getCouponRedemptionReport);
router.get('/dashboard', getDashboardStats);
router.post("/createprivacy-policy", savePrivacyPolicy);
router.get("/privacy-policy", getPrivacyPolicy);
router.put("/privacy-policy/:id", updatePrivacyPolicy);
router.delete("/privacy-policy/:id", deletePrivacyPolicy);
router.put('/updateusers/:userId', updateUserById);
router.delete('/deleteusers/:userId', deleteUserById);
router.put('/updatevendor/:vendorId', updateVendor);
router.delete('/deletevendor/:vendorId', deleteVendor);
router.get('/allvendordocs', getAllVendorDocuments);
router.get('/notifications', getAllNotifications);
router.delete('/notifications/:id', deleteNotificationById);
router.get('/quiz-questions', getQuizQuestions);
router.post('/createspin-reward', createSpinReward);

router.post("/spin-limit", setDailySpinLimit);

export default router;
