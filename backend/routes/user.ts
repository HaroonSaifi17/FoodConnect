import { randomUUID } from "node:crypto";
import express, { Request, Response } from "express";
import FoodPostModel from "./../models/foodPost";
const router = express.Router();
import multer from "multer";

const storage = multer.diskStorage({
  destination: "./files/images",
  filename(_req, file, cb) {
    const format = file.mimetype.split("/")[1];
    cb(null, randomUUID() + "." + format);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, cb) {
    cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype));
  },
});

router.post(
  "/addFoodPost",
  upload.single("img"),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) return res.status(400).json({ message: "A JPEG, PNG, WebP or GIF is required" });
      const { name, cooked, location, user } = req.body;
      const expiredIn= parseInt(req.body.expiredIn as string)
      const newFoodPost = new FoodPostModel({
        img: req.file?.filename,
        date:new Date().toLocaleString(),
        name,
        cooked,
        location,
        expiredIn,
        user,
      });

      await newFoodPost.save();

      res
        .status(201)
        .json({ message: "Food post added successfully", newFoodPost });
    } catch (err: any) {
      res
        .status(500)
        .json({ message: "Failed to add food post", error: err.message });
    }
  },
);

router.use("/image", express.static("./files/images", {
  dotfiles: "deny",
  index: false,
  setHeaders(res) {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
  },
}));

router.get("/getFoodPost", async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page), 10) || 1) - 1;
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit), 10) || 10));
    const sort = req.query.sort === "1" ? 1 : -1;
    const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 128) : "";
    const filter = {
      location: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" },
      cooked: req.query.cooked !== "false",
    };

    const pageno: number[] = [1];
    const posts = await FoodPostModel.find(filter)
      .lean()
      .sort({ date: sort === 1 ? "asc" : "desc" })
      .skip(page * limit)
      .limit(limit).exec();

    const total = await FoodPostModel.countDocuments(filter);

    let totalpage: number = Math.ceil(total / limit);

    if (totalpage > 1) {
      for (let i = 1; i < totalpage; i++) {
        pageno.push(i + 1);
      }
    }

    const response = {
      error: false,
      total,
      page: page + 1,
      limit,
      posts,
      pageno,
    };

    res.status(200).json(response);
  } catch (error:any) {
    res.status(401).send(error.message).end();
  }
});

export default router;
