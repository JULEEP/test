import jwt from 'jsonwebtoken';
import Admin from '../Models/Admin.js';
import User from '../Models/User.js';
import Vendor from '../Models/Vendor.js';
import Coupon from '../Models/Coupon.js';
import Category from '../Models/Category.js';
import Quiz from '../Models/Quizz.js';
import FunFact from '../Models/FunFacts.js';
import axios from 'axios';
import Feedback from '../Models/Feedback.js';
import PrivacyPolicy from '../Models/PrivacyPolicy.js';
import cloudinary from '../config/cloudinary.js';
import Notification from '../Models/Notification.js';
import SpinCoin from '../Models/SpinCoin.js';
import SpinConfig from '../Models/SpinConfig.js';


// Admin Register
export const registerAdmin = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: "Admin already exists with this email" });
    }

    const newAdmin = new Admin({ name, email, phone, password });
    await newAdmin.save();

    return res.status(201).json({
      message: "Admin registered successfully",
      admin: {
        id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        phone: newAdmin.phone,
        createdAt: newAdmin.createdAt,
      },
    });
  } catch (error) {
    console.error("Admin registration error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Admin Login
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Static password check
    const STATIC_PASSWORD = "Redemly@25";
    if (password !== STATIC_PASSWORD) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: admin._id, role: 'admin' }, process.env.JWT_SECRET_KEY, {
      expiresIn: '2h',
    });

    return res.status(200).json({
      message: "Admin logged in successfully",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};



// GET All Users Controller
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find();

    if (!users || users.length === 0) {
      return res.status(404).json({ message: 'No users found!' });
    }

    const formattedUsers = users.map((user) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      zipcode: user.zipcode,
      dateOfBirth: user.dateOfBirth,
      coins: user.coins,
      couponCode: user.couponCode || 'null',
      favoriteCoupons: user.favoriteCoupons || [],
      profileImage: user.profileImage || null,
      otp: user.otp || null,
      otpExpiry: user.otpExpiry || null,
      steps: user.steps || {},
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }));

    return res.status(200).json({
      message: 'Users retrieved successfully!',
      users: formattedUsers,
    });
  } catch (error) {
    console.error('Error retrieving users:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};



// GET Single User by ID
export const getUserById = async (req, res) => {
  try {
    const userId = req.params.userId;

    // Populate all referenced fields
    const user = await User.findById(userId)
      .populate('favoriteCoupons')
      .populate('MyCoupons.couponId')
      .populate('coinHistory.toUser')
      .populate('MyChatMembers.userId')
      .populate('notifications.senderId')
      .populate('notifications.vendorId');

    if (!user) {
      return res.status(404).json({ message: 'User not found!' });
    }

    // Format the response
    const formatted = {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      zipcode: user.zipcode,
      dateOfBirth: user.dateOfBirth,
      coins: user.coins,
      couponCode: user.couponCode || null,
      favoriteCoupons: user.favoriteCoupons || [],
      profileImage: user.profileImage || null,
      otp: user.otp || null,
      otpExpiry: user.otpExpiry || null,
      steps: user.steps || [],
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      __v: user.__v,
      location: user.location || null,
      coinHistory: user.coinHistory || [],
      MyCoupons: user.MyCoupons || [],
      claimedCoupons: user.claimedCoupons || [],
      MyChatMembers: user.MyChatMembers || [],
      notifications: user.notifications || [],
      onlineStatus: user.onlineStatus || false,
      couponHistory: user.couponHistory || [],
      coupons: user.coupons || 0
    };

    return res.status(200).json({
      message: 'User retrieved successfully!',
      user: formatted,
    });
  } catch (error) {
    console.error('Error fetching user by ID:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};



export const getAllVendors = async (req, res) => {
  try {
    const vendors = await Vendor.find();

    res.status(200).json({
      message: 'Vendors fetched successfully',
      vendors,
    });
  } catch (error) {
    console.error('Error fetching vendors:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


export const getVendorById = async (req, res) => {
  try {
    const { id } = req.params;

    const vendor = await Vendor.findById(id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    // Fetch all coupons for this vendor
    const coupons = await Coupon.find({ vendorId: id }).sort({ createdAt: -1 });

    // Fetch all feedbacks for this vendor and populate user details
    const feedbacks = await Feedback.find({ vendorId: id })
      .populate('userId', 'name profileImage') // populate name and profileImage of user
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Vendor fetched successfully',
      vendor,
      coupons,
      feedbacks,
    });
  } catch (error) {
    console.error('Error fetching vendor:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find()
      .populate({
        path: 'vendorId',
        select: 'name businessName businessLogo'  // sirf ye fields populate karna
      });

    res.status(200).json({
      message: 'All coupons fetched successfully',
      total: coupons.length,
      coupons,
    });
  } catch (error) {
    console.error('Get all coupons error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};



// Update coupon status controller
export const updateCouponStatus = async (req, res) => {
  try {
    const { id } = req.params;           // coupon id route param se milega
    const { status } = req.body;         // naya status request body se milega

    // Validate status if needed
    const allowedStatuses = ['approved', 'rejected', 'pending'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const coupon = await Coupon.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate({
      path: 'vendorId',
      select: 'name businessName businessLogo'
    });

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    res.status(200).json({
      message: 'Coupon status updated successfully',
      coupon,
    });
  } catch (error) {
    console.error('Update coupon status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete coupon controller
export const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;  // coupon id from route param

    const coupon = await Coupon.findByIdAndDelete(id);

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    res.status(200).json({
      message: 'Coupon deleted successfully',
    });
  } catch (error) {
    console.error('Delete coupon error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};



function generateCouponCode(length = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export const createCouponByAdmin = async (req, res) => {
  try {
    // Admin sends vendorId in body
    const { vendorId } = req.body;
    if (!vendorId) {
      return res.status(400).json({ message: 'vendorId is required' });
    }

    const {
      name,
      category,
      discountPercentage,
      requiredCoins,
      validityDate,
      couponCodeType = '%',         // Default value
      limitForSameUser = 1          // Default value
    } = req.body;

    const validity = new Date(validityDate);
    if (isNaN(validity.getTime())) {
      return res.status(400).json({ message: 'Invalid validityDate format' });
    }

    // Generate unique coupon code
    let couponCode;
    let isUnique = false;
    do {
      couponCode = generateCouponCode(8);
      const existing = await Coupon.findOne({ couponCode });
      if (!existing) isUnique = true;
    } while (!isUnique);

    // Handle coupon image upload if present
    let couponImageUrl = '';
    if (req.files && req.files.couponImage) {
      const couponImage = req.files.couponImage;

      // Upload coupon image to Cloudinary
      const uploadedImage = await cloudinary.uploader.upload(couponImage.tempFilePath, {
        folder: 'couponImages',
        resource_type: 'image',
        use_filename: true,
        unique_filename: true,
      });

      couponImageUrl = uploadedImage.secure_url;
    }

    // Create coupon with vendorId from admin request
    const coupon = new Coupon({
      vendorId,
      name,
      category,
      discountPercentage,
      requiredCoins,
      couponCode,
      validityDate: validity,
      couponCodeType,
      limitForSameUser,
      status: 'available', // ✅ changed from 'pending' to 'available'
      couponImage: couponImageUrl,
    });

    await coupon.save();


      // ✅ Create notification
    await Notification.create({
      vendorId,
      title: 'New Coupon Created',
      message: `Your coupon "${name}" has been added by admin and is now available.`,
      type: 'coupon',
    });

    res.status(201).json({
      message: 'Coupon created successfully by admin',
      coupon,
    });
  } catch (error) {
    console.error('Create coupon by admin error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};




// Create new category
export const createCategory = async (req, res) => {
  try {
    const { categoryName } = req.body;

    if (!categoryName) {
      return res.status(400).json({ message: 'categoryName is required' });
    }

    // Check if category already exists
    const existingCategory = await Category.findOne({ categoryName });
    if (existingCategory) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const category = new Category({ categoryName });
    await category.save();

    res.status(201).json({
      message: 'Category created successfully',
      category,
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ categoryName: 1 });
    res.status(200).json({
      message: 'Categories fetched successfully',
      categories,
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update category by ID
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { categoryName } = req.body;

    if (!categoryName) {
      return res.status(400).json({ message: 'categoryName is required' });
    }

    // Check if categoryName already exists for some other category
    const existingCategory = await Category.findOne({ categoryName, _id: { $ne: id } });
    if (existingCategory) {
      return res.status(400).json({ message: 'Category name already in use' });
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      { categoryName },
      { new: true, runValidators: true }
    );

    if (!updatedCategory) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.status(200).json({
      message: 'Category updated successfully',
      category: updatedCategory,
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete category by ID
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedCategory = await Category.findByIdAndDelete(id);

    if (!deletedCategory) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.status(200).json({
      message: 'Category deleted successfully',
      category: deletedCategory,
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const addBulkQuizzes = async (req, res) => {
  try {
    const { quizzes } = req.body;

    if (!quizzes || !Array.isArray(quizzes) || quizzes.length === 0) {
      return res.status(400).json({
        message: 'Quizzes array is required and cannot be empty.',
      });
    }

    // Basic validation for each quiz
    for (const quiz of quizzes) {
      const { topic, question, options, answer } = quiz;
      if (!topic || !question || !options || !answer || options.length !== 4) {
        return res.status(400).json({
          message:
            'Each quiz must include topic, question, exactly 4 options, and answer.',
        });
      }
    }

    const inserted = await Quiz.insertMany(quizzes);
    res.status(201).json({
      message: 'Quizzes added successfully',
      quizzes: inserted,
    });
  } catch (error) {
    console.error('Error adding bulk quizzes:', error);
    res.status(500).json({
      message: 'Server error while adding quizzes',
    });
  }
};


export const getAllQuizzes = async (req, res) => {
  try {
    // Get 'query' from query params
    const { query } = req.query;

    // Build the filter object
    const filter = query ? { topic: query } : {};

    // Fetch quizzes with optional filter, sorted by creation date
    const quizzes = await Quiz.find(filter).sort({ createdAt: -1 });

    res.status(200).json({ quizzes });
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({
      message: 'Server error while fetching quizzes',
    });
  }
};



export const addBulkFunFacts = async (req, res) => {
  try {
    const { funFacts } = req.body;

    if (!funFacts || !Array.isArray(funFacts) || funFacts.length === 0) {
      return res.status(400).json({
        message: 'funFacts array is required and cannot be empty.',
      });
    }

    // Optional: Validate structure
    for (const fact of funFacts) {
      const { id, fact: title, description, source, image, } = fact;
      if (!id || !title || !description || !source || !image) {
        return res.status(400).json({
          message: 'Each funFact must include all required fields.',
        });
      }
    }

    const insertedFacts = await FunFact.insertMany(funFacts);
    res.status(201).json({
      message: 'FunFacts added successfully',
      funFacts: insertedFacts,
    });
  } catch (error) {
    console.error('Error adding fun facts:', error);
    res.status(500).json({
      message: 'Server error while adding fun facts',
    });
  }
};

export const getAllFunFacts = async (req, res) => {
  try {
    const funFacts = await FunFact.find().sort({ pubDate: -1 });
    res.status(200).json({ funFacts });
  } catch (error) {
    console.error('Error fetching fun facts:', error);
    res.status(500).json({ message: 'Server error while fetching fun facts' });
  }
};


const FUNFACTCATEGORIES = [
  "Indian Food", "Cricket", "Culture", "Tech", "Success Stories", "Accidental Inventions",
  "U.S. vs. Indian Pop Culture", "Navigating Life in the U.S.", "Global Tech & Startups",
  "World History & Geography", "Famous Indian-Americans", "Food Fusion"
];

const FUNFACTPROMPTS = {
  "Indian Food": "You are a food historian. Provide a specific theme for a fun fact (e.g., 'Origin of Samosa,' 'History of Chai,' 'Ancient Spices of India'). Avoid: {avoid_topics_str}",
  "Cricket": "You are a cricket analyst. Provide a specific theme for a fun fact (e.g., 'First Indian Captain,' 'The Ashes Trophy Story,' 'Invention of the Googly'). Avoid: {avoid_topics_str}",
  "Culture": "You are a cultural expert for India. Provide a specific theme (e.g., 'History of Diwali,' 'Meaning of Namaste,' 'Indian Wedding Traditions'). Avoid: {avoid_topics_str}",
  "Tech": "You are a tech journalist. Provide a specific theme (e.g., 'India's First Supercomputer,' 'The Story of UPI,' 'Bangalore's Silicon Valley Nickname'). Avoid: {avoid_topics_str}",
  "Success Stories": "You are a biographer. Provide a theme about an Indian success story (e.g., 'Dhirubhai Ambani's Beginnings,' 'The ISRO Mars Mission Story,' 'Verghese Kurien and Amul'). Avoid: {avoid_topics_str}",
  "Accidental Inventions": "You are a science historian. Provide a theme about an accidental invention (e.g., 'The Invention of the Microwave,' 'The Story of Penicillin,' 'How Post-It Notes Were Created'). Avoid: {avoid_topics_str}",
  "U.S. vs. Indian Pop Culture": "You are a pop culture expert. Provide a theme comparing U.S. and Indian culture (e.g., 'Hollywood vs. Bollywood Box Office,' 'American Rap vs. Desi Hip Hop,' 'Comic Con vs. Local Festivals'). Avoid: {avoid_topics_str}",
  "Navigating Life in the U.S.": "You are a cultural guide. Provide a theme about navigating American life (e.g., 'The Origin of Tipping Culture,' 'Understanding American Football,' 'The Story of Black Friday Shopping'). Avoid: {avoid_topics_str}",
  "Global Tech & Startups": "You are a tech analyst. Provide a theme about the global tech scene (e.g., 'The Founding of Google,' 'What is a Unicorn Startup?',' 'The Rise of Silicon Valley'). Avoid: {avoid_topics_str}",
  "World History & Geography": "You are a historian. Provide a specific, interesting historical theme (e.g., 'The Silk Road,' 'The Fall of the Berlin Wall,' 'The Seven Wonders of the Ancient World'). Avoid: {avoid_topics_str}",
  "Famous Indian-Americans": "You are a biographer. Provide a theme about a famous Indian-American's achievement (e.g., 'Satya Nadella's Microsoft Story,' 'Mindy Kaling's Writing Career,' 'Sunita Williams in Space'). Avoid: {avoid_topics_str}",
  "Food Fusion": "You are a chef. Provide a theme about food fusion (e.g., 'The Origin of Chicken Tikka Masala,' 'The Story of the California Roll,' 'Indo-Chinese Cuisine'). Avoid: {avoid_topics_str}"
};

const GEMINI_API_KEY = 'AIzaSyCOi06p94fKvs4Qpy_hOZezoZW9QO-qU3o';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const MODEL = 'gemini-2.0-flash';

// function cleanJsonString(str) {
//   return str
//     .trim()
//     .replace(/^```json\s*/, '')
//     .replace(/^```\s*/, '')
//     .replace(/```$/, '')
//     .trim();
// }

export const generateFunFacts = async (req, res) => {
  try {
    const category = req.query.category;

    // Check if category is valid
    let promptBase = `
Generate 20 fun facts as a JSON object with key "funFacts", which is an array of objects. Each object should have:
- id: unique number starting from 1,
- fact: a short title of the fact,
- description: a brief description (1-2 sentences),
- source: credible source name,
- image: URL of a relevant image,
`;

    if (category && FUNFACTCATEGORIES.includes(category)) {
      // Use prompt for specific category, replace {avoid_topics_str} with empty or your avoid list
      const categoryPrompt = FUNFACTPROMPTS[category].replace('{avoid_topics_str}', '');
      promptBase += `\nOnly generate fun facts related to the category "${category}".\nTheme prompt for model: ${categoryPrompt}\n`;
    } else {
      // If no valid category, generate mixed category facts or all
      promptBase += `\nGenerate fun facts from all categories: ${FUNFACTCATEGORIES.join(', ')}.\n`;
    }

    promptBase += `\nReturn ONLY a valid JSON object.`;

    const response = await axios.post(
      `${GEMINI_BASE}/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      { contents: [{ parts: [{ text: promptBase }] }] }
    );

    const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleanedText = cleanJsonString(rawText);

    let json;
    try {
      json = JSON.parse(cleanedText);
    } catch (parseErr) {
      console.error('JSON parse error:', parseErr);
      return res.status(500).json({
        success: false,
        message: 'Failed to parse JSON from model response',
        rawText
      });
    }

    res.status(200).json({
      success: true,
      funFacts: json.funFacts || []
    });

  } catch (error) {
    console.error('Gemini error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Failed to generate fun facts' });
  }
};


const CATEGORIES = [
  "General Knowledge", "Tollywood", "Bollywood", "Python & Java", "SQL", "Startups",
  "Math", "Indian Food", "Cricket", "Culture", "Tech", "Success Stories",
  "Accidental Inventions", "U.S. vs. Indian Pop Culture", "Navigating Life in the U.S.",
  "Global Tech & Startups", "World History & Geography", "Famous Indian-Americans", "Food Fusion"
];

const QUIZZES_PER_REQUEST = 20;

const PROMPTS = {
  // Prompts for New Categories
  "General Knowledge": {
    "probe": "You are a quizmaster for an Indian audience. Provide a specific GK theme (e.g., 'Indian History Milestones,' 'Geography of India,' 'Indian Politics Basics,' 'National Symbols'). Avoid: {avoid_topics_str}",
    "main": `
        You are an expert quizmaster creating a General Knowledge quiz for an Indian audience, with a focus on relatability for Telugu speakers. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** Questions should be relevant to India. Include topics, people, and places familiar to a Telugu audience where appropriate.
        2.  **Difficulty:** The vast majority of questions (approx. 95%) must be easy to medium. Only include 1, or at most 2, hard questions per batch.
        3.  **Copyright & Originality:** Synthesize information to create original questions. Do NOT copy or closely paraphrase from any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Tollywood": {
    "probe": "You are a Tollywood (Telugu Cinema) historian. Provide a specific, interesting theme for a quiz (e.g., 'Chiranjeevi's 90s Films,' 'Mahesh Babu's Dialogues,' 'S.S. Thaman's Music,' 'Allu Arjun's Dance Hits'). Avoid: {avoid_topics_str}",
    "main": `
        You are a Tollywood expert creating a quiz for Telugu movie fans. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for Telugu movie fans. Questions should be culturally relevant and interesting.
        2.  **Difficulty:** Mostly easy to medium. Hard questions (1-2 per batch) should be for die-hard fans.
        3.  **Copyright & Originality:** Synthesize information to create original questions. Do NOT copy or closely paraphrase from any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Bollywood": {
    "probe": "You are a Bollywood film critic. Provide a specific theme for a quiz (e.g., 'Shah Rukh Khan's Iconic Roles,' 'A.R. Rahman's Bollywood Hits,' '90s Bollywood Comedy Films,' 'Famous Movie Endings'). Avoid: {avoid_topics_str}",
    "main": `
        You are a Bollywood expert creating a quiz for a general Indian audience. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for all Indian movie fans. Ensure questions are widely understandable.
        2.  **Difficulty:** Mostly easy to medium. Hard questions (1-2 per batch) can be about behind-the-scenes trivia or classic film history.
        3.  **Copyright & Originality:** Synthesize information to create original questions. Do NOT copy or closely paraphrase from any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Python & Java": {
    "probe": "You are a senior technical interviewer. Provide a specific programming topic for a quiz (e.g., 'Python Dictionaries vs. Java HashMaps,' 'Core Java OOP Concepts,' 'Python List Comprehensions,' 'Exception Handling in Java'). Avoid: {avoid_topics_str}",
    "main": `
        You are a senior software engineer conducting a technical interview. Generate {quizzes_per_request} questions about **'{sub_topic}'** for job seekers.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The questions are for developers preparing for interviews. They should test core concepts and practical knowledge.
        2.  **Difficulty:** Mostly medium difficulty, typical of a first-round technical interview. Include 1-2 hard questions per batch that test deeper understanding or edge cases, suitable for experienced pros.
        3.  **Copyright & Originality:** Create original problem scenarios. Do NOT copy questions from LeetCode, HackerRank, or other platforms. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'. The explanation must clarify *why* the answer is correct, often with a code snippet.
        `
  },
  "SQL": {
    "probe": "You are a database administrator. Provide a specific SQL topic for a quiz (e.g., 'INNER vs. OUTER JOINs,' 'SQL Aggregate Functions,' 'Database Normalization,' 'Writing Subqueries'). Avoid: {avoid_topics_str}",
    "main": `
        You are a data analyst conducting a SQL interview. Generate {quizzes_per_request} questions about **'{sub_topic}'** for job seekers.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The questions are for data professionals preparing for interviews. Test their logical and practical query-writing skills.
        2.  **Difficulty:** Mostly medium difficulty. Include 1-2 hard questions per batch on performance optimization or complex window functions.
        3.  **Copyright & Originality:** Create unique table schemas and query problems. Do NOT copy from existing interview prep sites. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'. The explanation should clarify the query logic.
        `
  },
  "Startups": {
    "probe": "You are a venture capitalist. Provide a specific theme for a startup quiz (e.g., 'Startup Funding Stages,' 'Famous Indian Unicorns,' 'Lean Startup Methodology,' 'Building an MVP'). Avoid: {avoid_topics_str}",
    "main": `
        You are a startup mentor advising new founders. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for aspiring entrepreneurs in India. Use relevant examples of Indian startups and terminology.
        2.  **Difficulty:** Mostly easy to medium, focusing on foundational knowledge. Hard questions (1-2 per batch) can be about specific business metrics or venture capital terms.
        3.  **Copyright & Originality:** Synthesize information to create original questions. Do NOT copy or closely paraphrase from any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  // Prompts for Previously Used Categories
  "Math": {
    "probe": "You are a math curriculum designer. Provide a specific math topic suitable for a quiz for an Indian audience (from school level to competitive exams). Avoid these topics: {avoid_topics_str}",
    "main": `
        You are an expert math tutor creating an engaging quiz for an Indian audience. Generate {quizzes_per_request} multiple-choice math questions based on the specific topic of: **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** Make it relatable to an Indian context. Use Indian names, cities, and scenarios.
        2.  **Difficulty:** The vast majority of questions (approx. 95%) must be easy to medium. Only include 1, or at most 2, hard questions per batch.
        3.  **Copyright & Originality:** Synthesize information to create original questions. Do NOT copy from any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Indian Food": {
    "probe": "You are a food historian specializing in Indian cuisine. Provide a specific theme for a quiz (e.g., 'Hyderabadi Biryanis,' 'Andhra Pickles,' 'Sweets of South India'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are an expert on Indian food, creating a quiz for a Telugu-speaking audience. Generate {quizzes_per_request} multiple-choice questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** Make it relatable to Telugu people. Refer to local dishes, ingredients, and festivals.
        2.  **Difficulty:** 90% of questions must be easy to medium. Only 1-2 questions per batch can be hard.
        3.  **Copyright & Originality:** Synthesize information to create original questions. Do NOT copy from any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Cricket": {
    "probe": "You are a cricket analyst. Provide a specific cricket-related theme for a quiz (e.g., 'IPL Records,' 'Famous Indian Captains,' 'Cricket Rules Basics,' 'T20 World Cup Highlights'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are a cricket expert creating a quiz for Indian cricket fans. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** Questions should be relevant to Indian cricket fans, especially Telugu audiences.
        2.  **Difficulty:** Most questions should be easy to medium. Include 1-2 hard questions for cricket buffs.
        3.  **Copyright & Originality:** Synthesize information to create original questions. Do NOT copy or closely paraphrase from any source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Culture": {
    "probe": "You are a cultural historian focusing on Indian traditions. Provide a specific theme for a quiz (e.g., 'Festivals of Andhra Pradesh,' 'Traditional Telugu Art Forms,' 'Indian Wedding Customs'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are an expert on Indian culture creating a quiz for Telugu-speaking audiences. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for Telugu speakers interested in their cultural heritage.
        2.  **Difficulty:** Mostly easy to medium. Include 1-2 challenging questions per batch.
        3.  **Copyright & Originality:** Create original questions. Avoid copying any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Tech": {
    "probe": "You are a tech blogger. Provide a specific technology theme for a quiz (e.g., 'Indian Tech Startups,' 'Blockchain Basics,' 'Artificial Intelligence in India'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are a tech enthusiast creating a quiz for Indian tech-savvy audiences. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for Indian tech enthusiasts. Use examples from Indian companies where relevant.
        2.  **Difficulty:** Mostly easy to medium. 1-2 hard questions per batch allowed.
        3.  **Copyright & Originality:** Create original questions. Avoid copying any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Success Stories": {
    "probe": "You are a business journalist. Provide a specific theme for a quiz (e.g., 'Indian Entrepreneurs,' 'Startup Success Stories,' 'Famous Indian CEOs'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are an expert on Indian business success stories. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for Indian business enthusiasts. Use real-world Indian examples.
        2.  **Difficulty:** Mostly easy to medium.
        3.  **Copyright & Originality:** Create original questions. Avoid copying any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Accidental Inventions": {
    "probe": "You are a science historian. Provide a specific theme for a quiz on accidental inventions (e.g., 'Famous Accidental Discoveries,' 'Inventions by Mistake,' 'Serendipitous Scientific Breakthroughs'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are an expert quizmaster on science history. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for science lovers interested in quirky history.
        2.  **Difficulty:** Mostly easy to medium.
        3.  **Copyright & Originality:** Create original questions. Avoid copying any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "U.S. vs. Indian Pop Culture": {
    "probe": "You are a pop culture expert. Provide a specific theme comparing U.S. and Indian pop culture (e.g., 'Bollywood vs. Hollywood Music,' 'American vs. Indian TV Shows,' 'Celebrities in Both Countries'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are a cultural expert comparing U.S. and Indian pop culture. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for Indian audiences curious about cross-cultural entertainment.
        2.  **Difficulty:** Mostly easy to medium.
        3.  **Copyright & Originality:** Create original questions. Avoid copying any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Navigating Life in the U.S.": {
    "probe": "You are an immigration expert. Provide a specific theme about Indian life in the U.S. (e.g., 'Indian-American Festivals,' 'Challenges for Indian Students,' 'Work Visa Basics'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are an expert on Indian diaspora life in the U.S. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for Indians living or planning to live in the U.S.
        2.  **Difficulty:** Mostly easy to medium.
        3.  **Copyright & Originality:** Create original questions. Avoid copying any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Global Tech & Startups": {
    "probe": "You are a global tech analyst. Provide a specific theme for a quiz (e.g., 'Silicon Valley Giants,' 'Emerging Tech in Asia,' 'Global Startup Ecosystems'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are a tech and startup expert creating a global quiz. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for tech enthusiasts interested in global trends.
        2.  **Difficulty:** Mostly easy to medium.
        3.  **Copyright & Originality:** Create original questions. Avoid copying any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "World History & Geography": {
    "probe": "You are a historian. Provide a specific theme for a quiz (e.g., 'Ancient Civilizations,' 'Famous Explorers,' 'World War II Key Events'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are an expert historian creating a quiz. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for history lovers.
        2.  **Difficulty:** Mostly easy to medium.
        3.  **Copyright & Originality:** Create original questions. Avoid copying any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Famous Indian-Americans": {
    "probe": "You are a cultural expert on Indian-Americans. Provide a specific theme for a quiz (e.g., 'Indian-American Scientists,' 'Famous Indian-American Entrepreneurs,' 'Indian-Americans in Politics'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are an expert on Indian-American culture creating a quiz. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for Indian-Americans and those interested in the diaspora.
        2.  **Difficulty:** Mostly easy to medium.
        3.  **Copyright & Originality:** Create original questions. Avoid copying any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  },
  "Food Fusion": {
    "probe": "You are a food critic. Provide a specific theme for a quiz on fusion cuisines (e.g., 'Indo-Chinese Dishes,' 'Tex-Mex in India,' 'Fusion Street Foods'). Avoid these themes: {avoid_topics_str}",
    "main": `
        You are a food expert creating a quiz on fusion cuisines. Generate {quizzes_per_request} questions about **'{sub_topic}'**.
        **CRITICAL INSTRUCTIONS:**
        1.  **Audience:** The quiz is for food lovers interested in fusion cuisines.
        2.  **Difficulty:** Mostly easy to medium.
        3.  **Copyright & Originality:** Create original questions. Avoid copying any single source. Avoid questions similar to these: {context_questions_str}
        4.  **Format:** Output ONLY a valid JSON array. Each object needs 'question', 'options', 'answer', 'explanation'.
        `
  }
};




export const generateQuizzes = async (req, res) => {
  try {
    const category = req.query.category || '';

    // Validate category
    if (category && !CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Valid options: ${CATEGORIES.join(', ')}`
      });
    }

    const avoidTopicsStr = '';
    const contextQuestionsStr = '';
    const sub_topic = category || 'General Knowledge';

    let prompt = '';

    if (category && PROMPTS[category]) {
      const promptTemplate = PROMPTS[category];

      const probeText = promptTemplate.probe.replace('{avoid_topics_str}', avoidTopicsStr);
      const mainText = promptTemplate.main
        .replace('{quizzes_per_request}', QUIZZES_PER_REQUEST)
        .replace('{sub_topic}', sub_topic)
        .replace('{avoid_topics_str}', avoidTopicsStr)
        .replace('{context_questions_str}', contextQuestionsStr);

      prompt = `${probeText}\n\n${mainText}\n\nReturn ONLY a valid JSON array.`;
    } else {
      prompt = `
Generate ${QUIZZES_PER_REQUEST} quiz questions as a JSON array. Each object should have:

- question: text,
- options: array of 4 possible answers,
- answer: correct answer,
- explanation: brief explanation.

Only generate quiz questions related to the topic "${sub_topic}".

Return ONLY a valid JSON array.
      `;
    }

    // Call Gemini API using your hardcoded constants
    const response = await axios.post(
      `${GEMINI_BASE}/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      { contents: [{ parts: [{ text: prompt }] }] }
    );

    const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleanedText = cleanJsonString(rawText);

    let quizzesArray;
    try {
      quizzesArray = JSON.parse(cleanedText);
      if (!Array.isArray(quizzesArray)) {
        throw new Error('Parsed JSON is not an array');
      }
    } catch (parseErr) {
      console.error('JSON parse error:', parseErr);
      return res.status(500).json({
        success: false,
        message: 'Failed to parse JSON from model response',
        rawText
      });
    }

    res.status(200).json({
      success: true,
      quizzes: quizzesArray
    });

  } catch (error) {
    console.error('Gemini error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Failed to generate quizzes' });
  }
};

export const generateNews = async (req, res) => {
  try {
    // Optional category or topic query
    const category = req.query.category || '';

    let prompt = `
Generate 20 latest news articles as a JSON object with a key "news" which is an array of objects. Each object should have:

- title: headline of the news,
- description: a brief summary (2-3 sentences),
- pubDate: publication date in "YYYY-MM-DD HH:mm:ss" format,
- source: credible news source name,
- link: URL of the news article,
- image: URL of a relevant image.

`;

    if (category) {
      prompt += `Only include news related to the topic "${category}".\n`;
    }

    prompt += `Return ONLY the valid JSON object.`;

    const response = await axios.post(
      `${GEMINI_BASE}/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      { contents: [{ parts: [{ text: prompt }] }] }
    );

    const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleanedText = cleanJsonString(rawText);

    let json;
    try {
      json = JSON.parse(cleanedText);
    } catch (parseErr) {
      console.error('JSON parse error:', parseErr);
      return res.status(500).json({
        success: false,
        message: 'Failed to parse JSON from model response',
        rawText
      });
    }

    res.status(200).json({
      success: true,
      news: json.news || []
    });
  } catch (error) {
    console.error('Gemini error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Failed to generate news' });
  }
};



export const getAllUsersWithCoupons = async (req, res) => {
  try {
    // Find all users and populate both MyCoupons and claimedCoupons
    const users = await User.find({})
      .populate({
        path: 'MyCoupons.couponId',
        select: 'name category discountPercentage requiredCoins couponCode validityDate status couponCodeType couponImage limitForSameUser createdAt updatedAt vendorId'
      })
      .populate({
        path: 'claimedCoupons',
        select: 'name category discountPercentage requiredCoins couponCode validityDate status couponCodeType couponImage limitForSameUser createdAt updatedAt vendorId'
      })
      .select('-password -otp -otpExpiry')
      .lean();

    // Format the response
    const formattedUsers = users.map(user => ({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      profileImage: user.profileImage,
      coins: user.coins,
      stats: {
        totalCouponsClaimed: user.claimedCoupons.length,
        totalActiveCoupons: user.MyCoupons.length,
      },
      activeCoupons: user.MyCoupons.map(coupon => ({
        _id: coupon.couponId?._id,
        name: coupon.couponId?.name,
        category: coupon.couponId?.category,
        discount: `${coupon.couponId?.discountPercentage}${coupon.couponId?.couponCodeType === '%' ? '% off' : ''}`,
        coinsCost: coupon.couponId?.requiredCoins,
        code: coupon.couponId?.couponCode,
        validUntil: coupon.couponId?.validityDate,
        status: coupon.status, // Active/Used/Expired
        image: coupon.couponId?.couponImage,
        claimedAt: coupon.claimedAt,
        vendorId: coupon.couponId?.vendorId,
      })).filter(coupon => coupon._id),

      couponHistory: user.claimedCoupons.map(coupon => ({
        _id: coupon._id,
        name: coupon.name,
        category: coupon.category,
        discount: `${coupon.discountPercentage}${coupon.couponCodeType === '%' ? '% off' : ''}`,
        coinsUsed: coupon.requiredCoins,
        code: coupon.couponCode,
        usedOn: coupon.validityDate, // Assuming validityDate is when it was used
        status: 'Used', // Marking as used since it's in claimedCoupons
        image: coupon.couponImage,
        vendorId: coupon.vendorId,
      }))
    }));

    res.status(200).json({
      success: true,
      count: formattedUsers.length,
      users: formattedUsers
    });

  } catch (error) {
    console.error('Error fetching users with coupons:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


export const getCouponUsageHistory = async (req, res) => {
  try {
    const users = await User.find({})
      .populate({
        path: 'MyCoupons.couponId',
        select: 'couponCode discountPercentage couponCodeType'
      })
      .populate({
        path: 'claimedCoupons',
        select: 'name category discountPercentage requiredCoins couponCode validityDate status couponCodeType couponImage vendorId'
      })
      .select('_id MyCoupons claimedCoupons')
      .lean();

    let history = [];
    let counter = 1;

    for (const user of users) {
      const customerId = `C${user._id.toString().slice(-3)}`; // like C001

      // Active/Downloaded coupons
      for (const mc of (user.MyCoupons || [])) {
        const coupon = mc.couponId || {};
        history.push({
          SI_No: counter++,
          Customer_ID: customerId,
          Coupon_ID: coupon.couponCode || 'N/A',
          Discount: `${coupon.discountPercentage || 0}${coupon.couponCodeType === '%' ? '% off' : ''}`,
          Coupon_Download_Date: formatDate(mc.claimedAt),
          Coupon_Redeemed_Date: 'N/A',
          Coupon_Redeemed_Time: 'N/A',
          Coupon_Order_Details: 'N/A',
          Order_Value: '$0.00',
          Feedback: 'N/A'
        });
      }

      // Claimed/Redeemed coupons
      for (const cc of (user.claimedCoupons || [])) {
        const coupon = cc;

        history.push({
          SI_No: counter++,
          Customer_ID: customerId,
          Coupon_ID: coupon.couponCode || 'N/A',
          Discount: `${coupon.discountPercentage || 0}${coupon.couponCodeType === '%' ? '% off' : ''}`,
          Coupon_Download_Date: formatDate(coupon.createdAt || coupon.validityDate),
          Coupon_Redeemed_Date: formatDate(coupon.validityDate),
          Coupon_Redeemed_Time: formatTime(coupon.validityDate),
          Coupon_Order_Details: 'N/A',
          Order_Value: '$0.00',
          Feedback: 'N/A',

          // 🎯 Extra fields as per getAllUsersWithCoupons
          _id: coupon._id,
          name: coupon.name,
          category: coupon.category,
          coinsUsed: coupon.requiredCoins,
          code: coupon.couponCode,
          usedOn: coupon.validityDate,
          status: 'Used',
          image: coupon.couponImage,
          vendorId: coupon.vendorId,
        });
      }
    }

    res.status(200).json({
      success: true,
      count: history.length,
      history
    });

  } catch (error) {
    console.error('getCouponUsageHistory error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch coupon usage history',
      error: error.message
    });
  }
};

function formatDate(date) {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toISOString().split('T')[0];
}
function formatTime(date) {
  if (!date) return 'N/A';
  return new Date(date).toLocaleTimeString('en-US', { // <-- FIXED locale string
    hour12: true,
    hour: '2-digit',
    minute: '2-digit'
  });
}


export const getCouponRedemptionReport = async (req, res) => {
  try {
    const users = await User.find({})
      .populate({
        path: 'claimedCoupons',
        select: 'name category discountPercentage requiredCoins couponCode validityDate status couponCodeType couponImage limitForSameUser createdAt updatedAt vendorId orderDetails orderValue feedback'
      })
      .select('_id name email phone claimedCoupons')
      .lean();

    let report = [];
    let siNo = 1;

    for (const user of users) {
      const customerId = `CUST${user._id.toString().slice(-3)}`;

      for (const coupon of user.claimedCoupons || []) {
        let vendorName = 'N/A';

        // ✅ Only fetch vendor name (no need for category)
        if (coupon.vendorId) {
          const vendor = await Vendor.findById(coupon.vendorId).select('name').lean();
          if (vendor) {
            vendorName = vendor.name || 'N/A';
          }
        }

        report.push({
          "SI_No": siNo++,
          "Customer_ID": customerId,
          "Vendor_Name": vendorName,
          "Coupon_Category": coupon.category || 'N/A', // ✅ replaced Vendor_Category
          "Product_Name": coupon.name || 'N/A',
          "Coupon_ID": coupon._id?.toString(),
          "Coupon_Name": coupon.name || 'N/A',
          "Coupon_Code": coupon.couponCode || 'N/A',
          "Discount (%)": `${coupon.discountPercentage || 0}${coupon.couponCodeType === '%' ? '%' : ''}`,
          "Download_Date": formatDate(coupon.createdAt),
          "Redeemed_Date": formatDate(coupon.validityDate),
          "Redeemed_Time": formatTime(coupon.validityDate),
          "Order_Details": coupon.orderDetails || 'N/A',
          "Order_Value": coupon.orderValue ? `₹${coupon.orderValue}` : '₹0.00',
          "Feedback": coupon.feedback || 'N/A'
        });
      }
    }

    return res.status(200).json({
      success: true,
      count: report.length,
      data: report
    });

  } catch (error) {
    console.error("getCouponRedemptionReport error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};


export const getDashboardStats = async (req, res) => {
  try {
    // Get Total Stats
    const [totalUsers, totalCoupons, totalVendors, totalCategories] = await Promise.all([
      User.countDocuments(),
      Coupon.countDocuments(),
      Vendor.countDocuments(),
      Category.countDocuments(),
    ]);

    // Dummy Data for Today Stats (you can replace these with real queries)
    const todaysCoupons = 25;
    const redeemedCouponsToday = 18;
    const revenueToday = 1450;

    const dailyActiveUsers = 215;
    const weeklyActiveUsers = 780;
    const monthlyActiveUsers = 1150;

    // Chart Data (use actual queries if needed)
    const earningsData = {
      today: [{ day: "Today", revenue: 220 }],
      weekly: [
        { day: "Mon", revenue: 200 },
        { day: "Tue", revenue: 350 },
        { day: "Wed", revenue: 500 },
        { day: "Thu", revenue: 750 },
        { day: "Fri", revenue: 600 },
        { day: "Sat", revenue: 900 },
        { day: "Sun", revenue: 650 },
      ],
      monthly: [
        { day: "Week 1", revenue: 1800 },
        { day: "Week 2", revenue: 2200 },
        { day: "Week 3", revenue: 2500 },
        { day: "Week 4", revenue: 2700 },
      ],
    };

    const redemptionData = {
      today: [{ day: "Today", redeemed: 8 }],
      weekly: [
        { day: "Mon", redeemed: 12 },
        { day: "Tue", redeemed: 18 },
        { day: "Wed", redeemed: 25 },
        { day: "Thu", redeemed: 20 },
        { day: "Fri", redeemed: 30 },
        { day: "Sat", redeemed: 35 },
        { day: "Sun", redeemed: 28 },
      ],
      monthly: [
        { day: "Week 1", redeemed: 120 },
        { day: "Week 2", redeemed: 140 },
        { day: "Week 3", redeemed: 160 },
        { day: "Week 4", redeemed: 180 },
      ],
    };

    const restaurantRedemptionData = {
      today: [
        { name: "Burger King", redeemed: 15 },
        { name: "McDonald's", redeemed: 12 },
        { name: "KFC", redeemed: 8 },
        { name: "Subway", redeemed: 6 },
        { name: "Pizza Hut", redeemed: 10 },
      ],
      weekly: [
        { name: "Burger King", redeemed: 85 },
        { name: "McDonald's", redeemed: 72 },
        { name: "KFC", redeemed: 58 },
        { name: "Subway", redeemed: 46 },
        { name: "Pizza Hut", redeemed: 60 },
        { name: "Domino's", redeemed: 55 },
        { name: "Taco Bell", redeemed: 42 },
      ],
      monthly: [
        { name: "Burger King", redeemed: 320 },
        { name: "McDonald's", redeemed: 280 },
        { name: "KFC", redeemed: 210 },
        { name: "Subway", redeemed: 180 },
        { name: "Pizza Hut", redeemed: 240 },
        { name: "Domino's", redeemed: 220 },
        { name: "Taco Bell", redeemed: 190 },
        { name: "Starbucks", redeemed: 170 },
        { name: "Dunkin'", redeemed: 150 },
      ],
    };

    const userInsightsData = [
      {
        user: "Rahul Sharma",
        lastLogin: "2025-06-10",
        offerRedeemed: 4,
        reviewGiven: 2,
        accountCreated: "2024-12-01",
        activities: {
          steps: 120,
          quiz: 3,
          news: 15,
          facts: 10,
        },
      },
      {
        user: "Anjali Verma",
        lastLogin: "2025-06-09",
        offerRedeemed: 6,
        reviewGiven: 3,
        accountCreated: "2024-11-15",
        activities: {
          steps: 200,
          quiz: 5,
          news: 25,
          facts: 14,
        },
      },
    ];

    const restaurantInsightsData = [
      {
        restaurant: "The Spice House",
        redemption: 120,
        avgRating: 4.5,
        activeOffer: 3,
        joinedDate: "2023-05-10",
      },
      {
        restaurant: "Burger Town",
        redemption: 150,
        avgRating: 4.0,
        activeOffer: 1,
        joinedDate: "2023-08-01",
      },
    ];

    const topRestaurantsData = {
      today: [
        { name: "Burger King", revenue: 4500, coupons: 15 },
        { name: "McDonald's", revenue: 3800, coupons: 12 },
      ],
      weekly: [
        { name: "Burger King", revenue: 28500, coupons: 85 },
        { name: "McDonald's", revenue: 23800, coupons: 72 },
      ],
      monthly: [
        { name: "Burger King", revenue: 112000, coupons: 320 },
        { name: "McDonald's", revenue: 98000, coupons: 280 },
      ],
    };

    res.status(200).json({
      success: true,
      data: {
        totals: {
          users: totalUsers,
          vendors: totalVendors,
          coupons: totalCoupons,
          categories: totalCategories,
        },
        todayStats: {
          todaysCoupons,
          redeemedCouponsToday,
          revenueToday,
        },
        activeUsers: {
          daily: dailyActiveUsers,
          weekly: weeklyActiveUsers,
          monthly: monthlyActiveUsers,
        },
        charts: {
          earningsData,
          redemptionData,
          restaurantRedemptionData,
          topRestaurantsData,
        },
        tables: {
          userInsightsData,
          restaurantInsightsData,
        },
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const savePrivacyPolicy = async (req, res) => {
  try {
    const { title, content, date } = req.body;

    if (!title || !content || !date) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }

    // Check if a policy already exists
    const existingPolicy = await PrivacyPolicy.findOne();

    let policy;
    if (existingPolicy) {
      // Update existing
      existingPolicy.title = title;
      existingPolicy.content = content;
      existingPolicy.date = date;
      policy = await existingPolicy.save();
    } else {
      // Create new
      policy = await PrivacyPolicy.create({ title, content, date });
    }

    res.status(200).json({ success: true, message: "Privacy Policy saved successfully.", data: policy });
  } catch (error) {
    console.error("Error saving privacy policy:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// Get Privacy Policy
export const getPrivacyPolicy = async (req, res) => {
  try {
    const policy = await PrivacyPolicy.findOne();

    if (!policy) {
      return res.status(404).json({ success: false, message: "Privacy Policy not found." });
    }

    res.status(200).json({ success: true, data: policy });
  } catch (error) {
    console.error("Error fetching privacy policy:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};


export const updatePrivacyPolicy = async (req, res) => {
  const { title, content, date } = req.body;
  try {
    const policy = await PrivacyPolicy.findByIdAndUpdate(
      req.params.id,
      { title, content, date },
      { new: true }
    );
    if (!policy) return res.status(404).json({ success: false, message: "Policy not found" });
    res.json({ success: true, data: policy });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete Privacy Policy by ID
export const deletePrivacyPolicy = async (req, res) => {
  try {
    const policy = await PrivacyPolicy.findByIdAndDelete(req.params.id);
    if (!policy) return res.status(404).json({ success: false, message: "Policy not found" });
    res.json({ success: true, message: "Privacy policy deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


// Update user by ID
export const updateUserById = async (req, res) => {
  const userId = req.params.userId;
  const updateData = req.body;

  try {
    const updatedUser = await User.findByIdAndUpdate(userId, updateData, {
      new: true, // return the updated document
      runValidators: true, // validate before update
    });

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found!' });
    }

    return res.status(200).json({
      message: 'User updated successfully!',
      data: updatedUser,
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Delete user by ID
export const deleteUserById = async (req, res) => {
  const userId = req.params.userId;

  try {
    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found!' });
    }

    return res.status(200).json({
      message: 'User deleted successfully!',
      data: deletedUser,
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};



// Update vendor by ID
export const updateVendor = async (req, res) => {
  try {
    const { vendorId } = req.params;
    const updateData = req.body;

    const updatedVendor = await Vendor.findByIdAndUpdate(vendorId, updateData, {
      new: true, // return the updated document
      runValidators: true,
    });

    if (!updatedVendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    res.status(200).json({
      message: 'Vendor updated successfully',
      updatedVendor,
    });
  } catch (error) {
    console.error('Error updating vendor:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete vendor by ID
export const deleteVendor = async (req, res) => {
  try {
    const { vendorId } = req.params;

    const deletedVendor = await Vendor.findByIdAndDelete(vendorId);

    if (!deletedVendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    res.status(200).json({
      message: 'Vendor deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting vendor:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getAllVendorDocuments = async (req, res) => {
  try {
    // Fetch all vendors and select name and documents
    const vendors = await Vendor.find({}, 'name documents');

    if (!vendors || vendors.length === 0) {
      return res.status(404).json({ message: 'No vendor documents found' });
    }

    res.status(200).json({
      message: 'All vendor documents fetched successfully',
      data: vendors,
    });
  } catch (error) {
    console.error('getAllVendorDocuments error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};



export const getAllNotifications = async (req, res) => {
  try {
    // Populate vendorId to get vendor name (only name field)
    const notifications = await Notification.find()
      .populate({ path: 'vendorId', select: 'name' })
      .sort({ createdAt: -1 });

    if (!notifications || notifications.length === 0) {
      return res.status(404).json({ message: 'No notifications found' });
    }

    // Format notifications to include vendorName instead of vendorId object
    const formattedNotifications = notifications.map((notif) => ({
      _id: notif._id,
      vendorId: notif.vendorId?._id || null,
      vendorName: notif.vendorId?.name || 'Unknown Vendor',
      title: notif.title,
      message: notif.message,
      isRead: notif.isRead,
      type: notif.type,
      createdAt: notif.createdAt,
      updatedAt: notif.updatedAt,
    }));

    res.status(200).json({
      message: 'All notifications fetched successfully',
      data: formattedNotifications,
    });
  } catch (error) {
    console.error('Get all notifications error:', error);
    res.status(500).json({
      message: 'Server error while fetching notifications',
      error: error.message,
    });
  }
};



export const deleteNotificationById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID presence
    if (!id) {
      return res.status(400).json({ message: 'Notification ID is required' });
    }

    const deleted = await Notification.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.status(200).json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      message: 'Server error while deleting notification',
      error: error.message,
    });
  }
};



const cleanJsonString = (str) => {
  const first = str.indexOf('[');
  const last = str.lastIndexOf(']');
  return str.slice(first, last + 1);
};

export const getQuizQuestions = async (req, res) => {
  try {
    const prompt = `
Generate 15 multiple-choice quiz questions in JSON array format.
Each object should have:
- question (string)
- options (array of 4 strings)
- answer (string)
Return ONLY the JSON array.
`;

    const response = await axios.post(
      `${GEMINI_BASE}/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: prompt }] }]
      }
    );

    const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleanedText = cleanJsonString(rawText);

    let questions;
    try {
      questions = JSON.parse(cleanedText);
    } catch (err) {
      return res.status(500).json({
        message: 'Failed to parse quiz questions from AI response',
        rawResponse: rawText,
      });
    }

    return res.status(200).json({
      message: 'Quiz questions fetched successfully',
      questions,
    });
  } catch (error) {
    console.error('Error fetching quiz questions:', error.response?.data || error.message);
    return res.status(500).json({
      message: 'Failed to fetch quiz questions',
      error: error.response?.data || error.message,
    });
  }
};


export const createSpinReward = async (req, res) => {
  try {
    const { coins, coupons } = req.body;

    if ((!coins || coins.length === 0) && (!coupons || coupons.length === 0)) {
      return res.status(400).json({
        success: false,
        message: "Please provide coins or coupons to create a spin reward"
      });
    }

    // Create new spin reward document
    const newSpinReward = new SpinCoin({
      coins: coins || [],
      coupons: coupons || []
    });

    await newSpinReward.save();

    res.status(201).json({
      success: true,
      message: "Spin reward created successfully",
      data: newSpinReward
    });
  } catch (error) {
    console.error("❌ Error creating spin reward:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};




export const setDailySpinLimit = async (req, res) => {
  try {
    const { dailySpinLimit } = req.body;
    if (!dailySpinLimit || dailySpinLimit < 1)
      return res.status(400).json({ success: false, message: "Invalid dailySpinLimit" });

    let config = await SpinConfig.findOne();
    if (!config) {
      config = await SpinConfig.create({ dailySpinLimit });
    } else {
      config.dailySpinLimit = dailySpinLimit;
      await config.save();
    }

    return res.status(200).json({ success: true, message: "Daily spin limit updated", dailySpinLimit });
  } catch (err) {
    console.error("Set daily spin limit error:", err);
    return res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};