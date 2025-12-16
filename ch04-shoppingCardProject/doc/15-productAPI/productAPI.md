# > Product API

- như ở phần phân tích database chúng ta đã có schema cho product, giờ chúng ta sẽ tạo API cho product

  ```ts
  interface Product {
    _id: ObjectId;
    name: string;
    quantity: number;
    rating_number: number;
    brand_id: ObjectId;
    origin: string; //xuất xứ
    volume: number; // dung tích
    weight: number; // khối lượng
    width: number;
    height: number;
    sold: number; //số lượng đã bán
    status: PRODUCT_STATUS; //còn hàng hay hết rồi
    category_id: ObjectId; //mã chủng loại
    ship_category_id: string; //chủng loại để đặt đơn bên ghn
  }

  interface Brand {
    _id: ObjectId;
    name: string;
    hotline: string;
    address: string;
  }

  interface Category {
    _id: ObjectId;
    name: string;
    desc: string;
  }

  enum PRODUCT_STATUS {
    Active,
    Stock,
  }
  ```

## Tạo schema cho brand, category, product

- trong `enums.ts` ta thêm `PRODUCT_STATUS`

  ```ts
  // enums of product
  export enum PRODUCT_STATUS {
    Active,
    Stock,
  }
  ```

- trong `models > schema` tạo `schema` cho `brand`, ta tạo file `Brand.schema.ts`

  ```ts
  import { ObjectId } from "mongodb";

  interface BrandType {
    _id?: ObjectId; //option
    name: string;
    hotline: string;
    address: string;
  }

  export default class Brand {
    _id?: ObjectId;
    name: string;
    hotline: string;
    address: string;
    constructor(brand: BrandType) {
      this._id = brand._id || new ObjectId();
      this.name = brand.name;
      this.hotline = brand.hotline;
      this.address = brand.address;
    }
  }
  ```

- trong `models > schema` tạo `schema` cho `category`, ta tạo file `Category.schema.ts`

  ```ts
  import { ObjectId } from "mongodb";

  interface CategoryType {
    _id?: ObjectId;
    name: string;
    desc: string;
  }

  export default class Category {
    _id: ObjectId;
    name: string;
    desc: string;
    constructor(category: CategoryType) {
      this._id = category._id || new ObjectId();
      this.name = category.name;
      this.desc = category.desc;
    }
  }
  ```

- trong `models > schema` tạo `schema` cho `product`, ta tạo file `Product.schema.ts`

  ```ts
  import { ObjectId } from "mongodb";
  import { PRODUCT_STATUS } from "~/constants/enums";

  interface ProductType {
    _id?: ObjectId;
    name: string;
    quantity: number;
    price: number;
    description: string;
    rating_number?: number;
    brand_id: ObjectId;
    origin: string; //xuất xứ
    volume: number; // dung tích
    weight: number; // khối lượng
    width: number;
    height: number;
    sold?: number; //số lượng đã bán
    status?: PRODUCT_STATUS; //còn hàng hay hết rồi
    category_id: ObjectId; //mã chủng loại
    ship_category_id: ObjectId; //chủng loại để đặt đơn bên ghn
  }
  export default class Product {
    _id: ObjectId;
    name: string;
    quantity: number;
    price: number;
    description: string;
    rating_number: number;
    brand_id: ObjectId;
    origin: string;
    volume: number;
    weight: number;
    width: number;
    height: number;
    sold: number;
    status: PRODUCT_STATUS;
    category_id: ObjectId;
    ship_category_id: ObjectId;

    constructor(product: ProductType) {
      this._id = product._id || new ObjectId();
      this.name = product.name;
      this.quantity = product.quantity;
      this.price = product.price;
      this.description = product.description;
      this.rating_number = product.rating_number || 5;
      this.brand_id = product.brand_id;
      this.origin = product.origin;
      this.volume = product.volume;
      this.weight = product.weight;
      this.width = product.width;
      this.height = product.height;
      this.sold = product.sold || 0;
      this.status = product.status || PRODUCT_STATUS.Active;
      this.category_id = product.category_id;
      this.ship_category_id = product.ship_category_id;
    }
  }
  ```

- trong `.env` thêm các` biến môi trường` lưu tên các `collections`

  ```json
  DB_BRANDS_COLLECTION = 'brands'
  DB_CATEGORY_COLLECTION = 'categories'
  DB_PRODUCTS_COLLECTION = 'products'
  ```

- vào `database.services.ts` để thêm các `get method`(accessor property) tạo| các `instance Collections` trong `mongo`

  ```ts
  import Brand from '~/models/schemas/Brand.schema'
  import Category from '~/models/schemas/Category.schema'
  import Product from '~/models/schemas/Product.schema'
  export default class DatabaseService{
      ...
      get Brands(): Collection<Brand> {
          return this.db.collection(process.env.DB_BRANDS_COLLECTION as string)
      }
      get Category(): Collection<Category> {
          return this.db.collection(process.env.DB_CATEGORY_COLLECTION as string)
      }
      get Products(): Collection<Product> {
          return this.db.collection(process.env.DB_PRODUCTS_COLLECTION as string)
      }
  }
  ```

## setup route cho flow shoping

- mình không làm quá sâu về nghiệp vụ logitic, mình chỉ tạo ra các API cơ bản:

  - brand:
    - `create brand`
    - `get all brand` (xử lý phân trang)
    - `get brand by id`
  - category:
    - `create category`
    - `get all category` (xử lý phân trang)
    - `get category by id`
  - product:
    - `create product`
    - `get all product` (xử lý phân trang)
    - `get product by id`
    - (`update product`, `delete product` các bạn sẽ tự làm theo ý mình nhé)
  - `get product by category` option
    - `get product by brand` option
    - `get product by status` option

# > setup route cho brand

## setup route cho brand

- tạo file `brand.routes.ts` tạo route `create brand`

  ```ts
  import express from "express";
  import { accessTokenValidator } from "~/middlewares/users.middlewares";
  const brandsRouter = express.Router();

  /*
        Description: Create a new brand
        path: /brands/create
        method: POST
        Header: {Authorization: Bearer <access_token>}
        body: {
            name: string;
            hotline: string;
            address: string;
        }
    */
  brandsRouter.post(
    "/create",
    accessTokenValidator,
    createBrandValidator,
    wrapAsync(createBrandController)
  );
  ```

  - thêm `route` vào `index.ts`

    ```ts
    app.use("/brands", brandsRouter);
    ```

- Trong `models > requests` tạo file `Brand.request.ts` thêm định nghĩa các `request` của `Brands`

  ```ts
  export interface CreateBrandReqBody {
    name: string;
    hotline: string;
    address: string;
  }
  ```

- trong `messages.ts` thêm

```ts
export const BRANDS_MESSAGES = {
  BRAND_NAME_IS_REQUIRED: "Brand name is required",
  BRAND_NAME_MUST_BE_A_STRING: "Brand name must be a string",
  CREATE_BRAND_SUCCESS: "Create brand success",
  BRAND_NAME_LENGTH_MUST_BE_FROM_1_TO_100:
    "Brand name length must be from 1 to 100",
  GET_BRANDS_SUCCESS: "Get brands success",
  GET_BRAND_SUCCESS: "Get brand success",
  UPDATE_BRAND_SUCCESS: "Update brand success",
  DELETE_BRAND_SUCCESS: "Delete brand success",
  HOTLINE_IS_REQUIRED: "Hotline is required",
  HOTLINE_MUST_BE_A_STRING: "Hotline must be a string",
  HOTLINE_LENGTH_MUST_BE_FROM_1_TO_12: "Hotline length must  be from 1 to 12",
  HOTLINE_IS_INVALID: "Hotline is invalid",
  ADDRESS_IS_REQUIRED: "Address is required",
  ADDRESS_MUST_BE_A_STRING: "Address must be a string",
  ADDRESS_LENGTH_MUST_BE_LESS_THAN_200: "Address length must be less than 200",
} as const;
```

- trong `regex.ts` thêm regex cho phone number

```ts
export const REGEX_PHONE_NUMBER = /^0[0-9]{9,11}$/;
```

- `tạo middlewares` cho `brand` trong `middlewares > brands.middlewares.ts`

  ```ts
  import { Request, Response, NextFunction } from "express";
  import { checkSchema, ParamSchema } from "express-validator";
  import { isLength } from "lodash";
  import { BRANDS_MESSAGES } from "~/constants/messages";
  import { validate } from "~/utils/validation";

  //tạo  ParamSchema để tái sử dụng lại khi cần
  const nameBrandSchema: ParamSchema = {
    notEmpty: {
      errorMessage: BRANDS_MESSAGES.BRAND_NAME_IS_REQUIRED,
    },
    isString: {
      errorMessage: BRANDS_MESSAGES.BRAND_NAME_MUST_BE_A_STRING,
    },
    trim: true,
    isLength: {
      options: {
        min: 1,
        max: 100,
      },
      errorMessage: BRANDS_MESSAGES.BRAND_NAME_LENGTH_MUST_BE_FROM_1_TO_100,
    },
  };
  export const numberPhoneSchema: ParamSchema = {
    notEmpty: {
      errorMessage: BRANDS_MESSAGES.HOTLINE_IS_REQUIRED,
    },
    isString: {
      errorMessage: BRANDS_MESSAGES.HOTLINE_MUST_BE_A_STRING,
    },
    isLength: {
      options: {
        min: 1,
        max: 12,
      },
      errorMessage: BRANDS_MESSAGES.HOTLINE_LENGTH_MUST_BE_FROM_1_TO_12,
    },
    trim: true,
    custom: {
      options: (value: string) => {
        return REGEX_PHONE_NUMBER.test(value);
      },
      errorMessage: BRANDS_MESSAGES.HOTLINE_IS_INVALID,
    },
  };

  export const addressSchema: ParamSchema = {
    notEmpty: {
      errorMessage: BRANDS_MESSAGES.ADDRESS_IS_REQUIRED,
    },
    isString: {
      errorMessage: BRANDS_MESSAGES.ADDRESS_MUST_BE_A_STRING,
    },
    isLength: {
      options: {
        min: 1,
        max: 200,
      },
      errorMessage: BRANDS_MESSAGES.ADDRESS_LENGTH_MUST_BE_LESS_THAN_200,
    },
    trim: true,
  };

  //kiểm tra các thông tin khi muốn tạo mới 1 brand
  export const createBrandValidator = validate(
    checkSchema({
      name: nameBrandSchema,
      hotline: numberPhoneSchema,
      address: addressSchema,
    })
  );
  ```

- tạo file `brands.controllers.ts` để tạo `createBrandController`

```ts
import { Request, Response } from "express";
import { CreateBrandReqBody } from "~/models/requests/Brand.request";
import { ParamsDictionary } from "express-serve-static-core";
import usersService from "~/services/users.services";
import HTTP_STATUS from "~/constants/httpStatus";
import { BRANDS_MESSAGES, USERS_MESSAGES } from "~/constants/messages";
import { ErrorWithStatus } from "~/models/Errors";
export const createBrandController = async (
  req: Request<ParamsDictionary, any, CreateBrandReqBody>,
  res: Response
) => {
  const { user_id } = req.decoded_authorization as TokenPayload;

  // kiểm tra xem người dùng có phải admin không ?
  const isAdmin = await usersService.isAdmin(user_id); // chưa làm
  if (!isAdmin) {
    throw new ErrorWithStatus({
      message: USERS_MESSAGES.USER_IS_NOT_ADMIN,
      status: HTTP_STATUS.FORBIDDEN,
    });
  }
  // tạo brand
  const brand = await brandsService.createBrand(req.body); // chưa làm
  return res.status(HTTP_STATUS.CREATED).json({
    message: BRANDS_MESSAGES.CREATE_BRAND_SUCCESS,
    result: brand,
  });
};
```

- vào `httpStatus.ts` thêm `HTTP_STATUS.FORBIDDEN`

```ts
FORBIDDEN: 403;
```

- vào `messages.ts` thêm cho `USERS_MESSAGES`

```ts
USER_IS_NOT_ADMIN: "User is not admin";
```

- vào ` users.services.ts``   thêm  `isAdmin` method

```ts
  async isAdmin(user_id: string) {
    const user = await databaseService.users.findOne({ _id: new ObjectId(user_id) })
    if (!user) {
      throw new ErrorWithStatus({
        message: USERS_MESSAGES.USER_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    }
    return user.role === USER_ROLE.Admin
  }
```

- tạo `brands.services.ts` để tạo method `createBrand`

```ts
import { CreateBrandReqBody } from "~/models/requests/Brand.request";
import databaseService from "./database.services";

class BrandService {
  async createBrand(brand: CreateBrandReqBody) {
    // tạo brand
    const result = await databaseService.Brands.insertOne(brand);
    return result;
  }
}
const brandService = new BrandService();
export default brandService;
```

- test

  - tạo folder `brand` và new Request `create-brand`
  - truyền thiếu, nhớ đăng nhập
    ![alt text](image.png)
  - truyền đủ, nhưng sai
    ![alt text](image-1.png)
  - truyền đủ, đúng, k phải admin
    ![alt text](image-2.png)
  - fix account về admin
    ![alt text](image-3.png)
  - kiểm tra trong `mongo`
  ![alt text](image-4.png)
  <!-- soạn xong  phần này, giờ soạn get 1 và get all -->

  - thêm một vài nhà cung cấp nữa

  ```json
  {
    "name": "Đồng Tiền Bủn",
    "address": "561 Sư Vạn Hạnh, Phường 13, Quận 10, Thành phố Hồ Chí Minh",
    "hotline": "09018006828"
  }
  {
    "name": "5 Con Đường",
    "address": "17 Lê Duẩn, Phường Bến Nghé, Quận 1, Thành phố Hồ Chí Minh",
    "hotline": "0934840505"
  }
  {
    "name": "Bố Buội",
    "address": "1 Hàn Thuyên, Phường Bến Nghé, Quận 1, Thành phố Hồ Chí Minh",
    "hotline": "0976070696"
  }
  ```

  ![alt text](image-5.png)

## Get infor brand by id

- tạo route `get brand by id` trong `brand.routes.ts`

```ts
/*
    Description: Get Brand by ID
    path: /brands/:id
    method: get
*/
brandsRouter.get("/:id", wrapAsync(getBrandController));
```

- tạo định nghĩa cho param truyền lên trong `Brand.request.ts`

```ts
import { ParamsDictionary } from "express-serve-static-core";

export interface getBrandReqParams extends ParamsDictionary {
  id: string;
}
```

- tạo controller`getBrandController` trong `brands.controllers.ts`

```ts
export const getBrandController = async (
  req: Request<getBrandReqParams>,
  res: Response
) => {
  const brand = await brandService.getBrandById(req.params.id); // chưa làm
  return res.status(HTTP_STATUS.OK).json({
    result: brand,
  });
};
```

- tạo method `getBrandById` trong `brands.services.ts`

```ts

class BrandService {
  ...
  async getBrandById(id: string) {
    // lấy brand theo id
    const result = await databaseService.Brands.findOne({ _id: new ObjectId(id) })
    if (!result) {
      throw new ErrorWithStatus({
        message: BRANDS_MESSAGES.BRAND_NOT_FOUND,
        status: 404
      })
    }
    return result
  }
}
```

- thêm message trong `messages.ts`

```ts
export const BRANDS_MESSAGES = {
  ...
  BRAND_NOT_FOUND: "Brand not found",
  ...
} as const;
```

- test lại với id sai
  ![alt text](image-6.png)
- id đúng
  ![alt text](image-7.png)

## Get all brand

- tạo route `get all brand` trong `brand.routes.ts`

```ts
/*
    Description: Get All Brands
    path: /brands/
    method: get
*/
brandsRouter.get("/", wrapAsync(getAllBrandController));
```

- tạo controller`getAllBrandController` trong `brands.controllers.ts`

```ts
export const getAllBrandController = async (req: Request, res: Response) => {
  const brands = await brandService.getAllBrand(); // chưa làm
  return res.status(HTTP_STATUS.OK).json({
    result: brands,
  });
};
```

- tạo method `getAllBrand` trong `brands.services.ts`

```ts
async getAllBrand() {
    // lấy tất cả brand
    const result = await databaseService.Brands.find().toArray()
    return result
  }
```

- **ta sẽ không làm phân trang trong đoạn này vì danh sách các brand không quá nhiều, và ta muốn nó hiển thị dưới dạng select-option tag**
- test
  ![alt text](image-7.png)

# > setup route cho category

## API create category

- tạo file `category.routes.ts` trong folder `routes`

  ```ts
  import express from "express";
  import { accessTokenValidator } from "~/middlewares/users.middlewares";
  import { wrapAsync } from "~/utils/handle";
  const categoriesRouter = express.Router();

  /*
      Description: Create a new category
      path: /categories/create
      method: POST
      Header: {Authorization: Bearer <access_token>}
      body: {
        name: string
        desc: string
      }
  */
  categoriesRouter.post(
    "/create",
    accessTokenValidator,
    createCategoryValidator,
    wrapAsync(createCategoryController)
  );
  ```

- thêm `route` vào `index.ts`

  ```ts
  app.use("/categories", categoriesRouter);
  ```

- tạo định nghĩa `request` cho `category` trong `models > requests > Category.request.ts`

  ```ts
  export interface CreateCategoryReqBody {
    name: string;
    desc: string;
  }
  ```

- tạo message cho `category` trong `messages.ts`

  ```ts
  export const CATEGORY_MESSAGES = {
    CATEGORY_NAME_IS_REQUIRED: "Category name is required",
    CATEGORY_NAME_MUST_BE_A_STRING: "Category name must be a string",
    CREATE_CATEGORY_SUCCESS: "Create category success",
    CATEGORY_NAME_LENGTH_MUST_BE_FROM_1_TO_100:
      "Category name length must be from 1 to 100",
    GET_CATEGORIES_SUCCESS: "Get categories success",
    GET_CATEGORY_SUCCESS: "Get category success",
    UPDATE_CATEGORY_SUCCESS: "Update category success",
    DELETE_CATEGORY_SUCCESS: "Delete category success",
    CATEGORY_DESC_IS_REQUIRED: "Category description is required",
    CATEGORY_DESC_MUST_BE_A_STRING: "Category description must be a string",
    CATEGORY_DESC_LENGTH_MUST_BE_FROM_1_TO_300:
      "Category description length must be from 1 to 300",
    CATEGORY_NOT_FOUND: "Category not found",
  } as const;
  ```

- tạo `middlewares` cho `category` trong `middlewares > categories.middlewares.ts`

  ```ts
  import { Request, Response, NextFunction } from "express";
  import { checkSchema, ParamSchema } from "express-validator";
  import { CATEGORY_MESSAGES } from "~/constants/messages";
  import { validate } from "~/utils/validation";

  //tạo  ParamSchema để tái sử dụng lại khi cần
  const nameCategorySchema: ParamSchema = {
    notEmpty: {
      errorMessage: CATEGORY_MESSAGES.CATEGORY_NAME_IS_REQUIRED,
    },
    isString: {
      errorMessage: CATEGORY_MESSAGES.CATEGORY_NAME_MUST_BE_A_STRING,
    },
    trim: true,
    isLength: {
      options: {
        min: 1,
        max: 100,
      },
      errorMessage:
        CATEGORY_MESSAGES.CATEGORY_NAME_LENGTH_MUST_BE_FROM_1_TO_100,
    },
  };

  //kiểm tra các thông tin khi muốn tạo mới 1 CATEGORY
  export const createCategoryValidator = validate(
    checkSchema({
      name: nameCategorySchema,
      desc: {
        notEmpty: {
          errorMessage: CATEGORY_MESSAGES.CATEGORY_DESC_IS_REQUIRED,
        },
        isString: {
          errorMessage: CATEGORY_MESSAGES.CATEGORY_DESC_MUST_BE_A_STRING,
        },
        trim: true,
        isLength: {
          options: {
            min: 1,
            max: 300,
          },
          errorMessage:
            CATEGORY_MESSAGES.CATEGORY_DESC_LENGTH_MUST_BE_FROM_1_TO_300,
        },
      },
    })
  );
  ```

- tạo `controllers` cho `category` trong `controllers > categories.controllers.ts`

  ```ts
  import { Request, Response } from "express";
  import { ParamsDictionary } from "express-serve-static-core";
  import usersService from "~/services/users.services";
  import HTTP_STATUS from "~/constants/httpStatus";
  import { BRANDS_MESSAGES, USERS_MESSAGES } from "~/constants/messages";
  import { ErrorWithStatus } from "~/models/Errors";
  import brandService from "~/services/brands.services";
  import { TokenPayload } from "~/models/requests/User.request";
  import { CreateCategoryReqBody } from "~/models/requests/Category.request";
  export const createCategoryController = async (
    req: Request<ParamsDictionary, any, CreateCategoryReqBody>,
    res: Response
  ) => {
    //kiểm tra xem người dùng có phải admin không ?
    const { user_id } = req.decoded_authorization as TokenPayload;
    const isAdmin = await usersService.isAdmin(user_id);
    if (!isAdmin) {
      throw new ErrorWithStatus({
        message: USERS_MESSAGES.USER_IS_NOT_ADMIN,
        status: HTTP_STATUS.FORBIDDEN,
      });
    }
    //tạo category
    const category = await categoryService.createCategory(req.body); //chưa làm
    return res.status(HTTP_STATUS.CREATED).json({
      message: BRANDS_MESSAGES.CREATE_BRAND_SUCCESS,
      result: category,
    });
  };
  ```

- tạo categoryService trong `services > categories.services.ts`

  ```ts
  import { CreateCategoryReqBody } from "~/models/requests/Category.request";
  import databaseService from "./database.services";
  import Category from "~/models/schemas/Category.schema";

  class CategoryService {
    async createCategory(category: CreateCategoryReqBody) {
      // tạo category
      const result = await databaseService.Category.insertOne(
        new Category(category)
      );
      return result;
    }
  }

  const categoryService = new CategoryService();

  export default categoryService;
  ```

- test: login trước khi thao tác
  ![alt text](image-8.png)
  ![alt text](image-9.png)
- thêm
  ```json
  {
    "name": "phụ kiện: trang sức",
    "desc": "tăng điểm nhấn cho trang phục thêm phần cá tính"
  }
  ```

## API get category by id

- tạo route get category by id trong `category.routes.ts`

```ts
/*
    Description: get a category infor by id
    path: /categories/:id
    method: get
*/
categoriesRouter.get("/:id", wrapAsync(getCategoryController));
```

- mô tả params trong `Category.request.ts`

```ts
export interface getCategoryReqParams extends ParamsDictionary {
  id: string;
}
```

- tạo controller`getCategoryController` trong `categories.controllers.ts`

```ts
export const getCategoryController = async (
  req: Request<getBrandReqParams>,
  res: Response
) => {
  const category = await categoryService.getCategoryById(req.params.id); //chưa làm
  return res.status(HTTP_STATUS.OK).json({
    result: category,
  });
};
```

- tạo method `getCategoryById` trong `categories.services.ts`

```ts
class CategoryService {
  ...
  async getCategoryById(id: string) {
    // lấy category theo id
    const result = await databaseService.Category.findOne({ _id: new ObjectId(id) })
    if (!result) {
      throw new ErrorWithStatus({
        message: CATEGORY_MESSAGES.CATEGORY_NOT_FOUND,
        status: 404
      })
    }
    return result
  }
}
```

- test
  ![alt text](image-10.png)

## API get all category

- tạo route get all category trong `category.routes.ts`

  ```ts
  /*
      Description: get all category
      path: /categories/
      method: get
  */
  categoriesRouter.get("/", wrapAsync(getAllCategoryController));
  ```

- tạo controller`getAllCategoryController` trong `categories.controllers.ts`

  ```ts
  export const getAllCategoryController = async (
    req: Request,
    res: Response
  ) => {
    const categories = await categoryService.getAllCategory();
    return res.status(HTTP_STATUS.OK).json({
      result: categories,
    });
  };
  ```

- tạo `getAllCategory` trong `categories.services.ts`

  ```ts
  async getAllCategory() {
    // lấy tất cả category
    const result = await databaseService.Category.find().toArray()
    return result
  }
  ```

- test
  ![alt text](image-11.png)

# > setup route cho product

## API create product

- tạo `product.routes.ts` tạo route `create product`

  ```ts
  /*
      Description: Create a new product
      path: /products/create
      method: POST
      Header: {Authorization: Bearer <access_token>
      body: {
          name: string
          quantity: number
          price: number
          description: string
          brand_id: ObjectId
          origin: string //xuất xứ
          volume: number // dung tích
          weight: number // khối lượng
          width: number
          height: number
          category_id: string //mã chủng loại
          ship_category_id: string //chủng loại để đặt đơn bên ghn
          media: string[]
      }
  */
  productsRouter.post(
    "/create",
    accessTokenValidator,
    createProductValidator,
    wrapAsync(createProductController)
  );
  ```

- tạo request cho `product` trong `models > requests > Product.request.ts`

  ```ts
  export interface CreateProductReqBody {
    name: string;
    quantity: number;
    price: number;
    description: string;
    brand_id: string;
    origin: string; //xuất xứ
    volume: number; // dung tích
    weight: number; // khối lượng
    width: number;
    height: number;
    category_id: string; //mã chủng loại
    ship_category_id: string; //chủng loại để đặt đơn bên ghn
    medias: Media[];
  }
  ```

- tạo `message`

```ts
export const PRODUCT_MESSAGES = {
  PRODUCT_NAME_IS_REQUIRED: "Product name is required",
  PRODUCT_NAME_MUST_BE_A_STRING: "Product name must be a string",
  PRODUCT_NAME_LENGTH_MUST_BE_FROM_1_TO_100:
    "Product name length must be from 1 to 100",
  PRODUCT_QUANTITY_IS_REQUIRED: "Product quantity is required",
  PRODUCT_QUANTITY_MUST_BE_A_NUMBER: "Product quantity must be a number",
  PRODUCT_QUANTITY_MUST_BE_A_POSITIVE_NUMBER:
    "Product quantity must be a positive number",
  BRAND_ID_IS_REQUIRED: "Brand id is required",
  BRAND_ID_MUST_BE_A_STRING: "Brand id must be a string",
  BRAND_ID_MUST_BE_A_VALID_OBJECT_ID: "Brand id must be a valid object id",
  ORIGIN_IS_REQUIRED: "Origin is required",
  ORIGIN_MUST_BE_A_STRING: "Origin must be a string",
  ORIGIN_LENGTH_MUST_BE_FROM_1_TO_100: "Origin length must be less than 100",
  PRODUCT_VOLUME_IS_REQUIRED: "Product volume is required",
  PRODUCT_VOLUME_MUST_BE_A_NUMBER: "Product volume must be a number",
  PRODUCT_VOLUME_MUST_BE_A_POSITIVE_NUMBER:
    "Product volume must be a positive number",
  PRODUCT_WEIGHT_IS_REQUIRED: "Product weight is required",
  PRODUCT_WEIGHT_MUST_BE_A_NUMBER: "Product weight must be a number",
  PRODUCT_WEIGHT_MUST_BE_A_POSITIVE_NUMBER:
    "Product weight must be a positive number",
  PRODUCT_WIDTH_IS_REQUIRED: "Product width is required",
  PRODUCT_WIDTH_MUST_BE_A_NUMBER: "Product width must be a number",
  PRODUCT_WIDTH_MUST_BE_A_POSITIVE_NUMBER:
    "Product width must be a positive number",
  PRODUCT_HEIGHT_IS_REQUIRED: "Product height is required",
  PRODUCT_HEIGHT_MUST_BE_A_NUMBER: "Product height must be a number",
  PRODUCT_HEIGHT_MUST_BE_A_POSITIVE_NUMBER:
    "Product height must be a positive number",
  CATEGORY_IS_REQUIRED: "Category is required",
  CATEGORY_MUST_BE_A_STRING: "Category must be a string",
  CATEGORY_MUST_BE_A_VALID_OBJECT_ID: "Category must be a valid object id",
  SHIP_CATEGORY_ID_IS_REQUIRED: "Ship category id is required",
  SHIP_CATEGORY_ID_MUST_BE_A_STRING: "Ship category id must be a string",
  SHIP_CATEGORY_ID_MUST_BE_A_VALID_OBJECT_ID:
    "Ship category id must be a valid object id",
  MEDIAS_MUST_BE_AN_ARRAY: "Medias must be an array",
  MEDIAS_LENGTH_MUST_BE_GREATER_THAN_0: "Medias length must be greater than 0",
  CREATE_PRODUCT_SUCCESS: "Create product success",
  MEDIAS_IS_INVALID: "Medias is invalid",
  PRODUCT_PRICE_IS_REQUIRED: "Product price is required",
  PRODUCT_PRICE_MUST_BE_A_NUMBER: "Product price must be a number",
  PRODUCT_PRICE_MUST_BE_A_POSITIVE_NUMBER:
    "Product price must be a positive number",
  PRODUCT_DESCRIPTION_IS_REQUIRED: "Product description is required",
  PRODUCT_DESCRIPTION_MUST_BE_A_STRING: "Product description must be a string",
  PRODUCT_DESCRIPTION_LENGTH_MUST_BE_FROM_1_TO_1000:
    "Product description length must be from 1 to 1000",
  PRODUCT_ID_IS_REQUIRED: "Product id is required",
  PRODUCT_NOT_FOUND: "Product not found",
  GET_PRODUCTS_SUCCESS: "Get products success",
  PRODUCT_ID_MUST_BE_A_STRING: "Product id must be a string",
  PRODUCT_ID_MUST_BE_A_VALID_OBJECT_ID: "Product id must be a valid object id",
  GET_PRODUCT_SUCCESS: "Get product success",
} as const;
```

- tạo `products.middlewares.ts`

  ```ts
  import { Request, Response, NextFunction } from "express";
  import { checkSchema, ParamSchema } from "express-validator";
  import { ObjectId } from "mongodb";
  import { MediaType } from "~/constants/enums";
  import { PRODUCT_MESSAGES } from "~/constants/messages";
  import { ErrorWithStatus } from "~/models/Errors";
  import { Media } from "~/models/Other";
  import { validate } from "~/utils/validation";

  export const createProductValidator = validate(
    checkSchema(
      {
        name: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_NAME_IS_REQUIRED,
          },
          isString: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_NAME_MUST_BE_A_STRING,
          },
          trim: true,
          isLength: {
            options: {
              min: 1,
              max: 100,
            },
            errorMessage:
              PRODUCT_MESSAGES.PRODUCT_NAME_LENGTH_MUST_BE_FROM_1_TO_100,
          },
        },
        quantity: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_QUANTITY_IS_REQUIRED,
          },
          isNumeric: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_QUANTITY_MUST_BE_A_NUMBER,
          },

          custom: {
            options: (value: string) => {
              return Number(value) >= 0;
            },
            errorMessage:
              PRODUCT_MESSAGES.PRODUCT_QUANTITY_MUST_BE_A_POSITIVE_NUMBER,
          },
        },
        price: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_PRICE_IS_REQUIRED,
          },
          isNumeric: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_PRICE_MUST_BE_A_NUMBER,
          },

          custom: {
            options: (value: string) => {
              return Number(value) >= 0;
            },
            errorMessage:
              PRODUCT_MESSAGES.PRODUCT_PRICE_MUST_BE_A_POSITIVE_NUMBER,
          },
        },
        description: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_DESCRIPTION_IS_REQUIRED,
          },
          isString: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_DESCRIPTION_MUST_BE_A_STRING,
          },
          trim: true,
          isLength: {
            options: {
              min: 1,
              max: 1000,
            },
            errorMessage:
              PRODUCT_MESSAGES.PRODUCT_DESCRIPTION_LENGTH_MUST_BE_FROM_1_TO_1000,
          },
        },
        brand_id: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.BRAND_ID_IS_REQUIRED,
          },
          isString: {
            errorMessage: PRODUCT_MESSAGES.BRAND_ID_MUST_BE_A_STRING,
          },
          custom: {
            options: (value: string) => {
              if (!ObjectId.isValid(value)) {
                throw new Error(
                  PRODUCT_MESSAGES.BRAND_ID_MUST_BE_A_VALID_OBJECT_ID
                );
              }
              return true;
            },
          },
        },
        origin: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.ORIGIN_IS_REQUIRED,
          },
          isString: {
            errorMessage: PRODUCT_MESSAGES.ORIGIN_MUST_BE_A_STRING,
          },
          trim: true,
          isLength: {
            options: {
              min: 1,
              max: 100,
            },
            errorMessage: PRODUCT_MESSAGES.ORIGIN_LENGTH_MUST_BE_FROM_1_TO_100,
          },
        },
        volume: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_VOLUME_IS_REQUIRED,
          },
          isNumeric: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_VOLUME_MUST_BE_A_NUMBER,
          },

          custom: {
            options: (value: string) => {
              return Number(value) >= 1;
            },
            errorMessage:
              PRODUCT_MESSAGES.PRODUCT_VOLUME_MUST_BE_A_POSITIVE_NUMBER,
          },
        },
        weight: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_WEIGHT_IS_REQUIRED,
          },
          isNumeric: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_WEIGHT_MUST_BE_A_NUMBER,
          },

          custom: {
            options: (value: string) => {
              return Number(value) >= 1;
            },
            errorMessage:
              PRODUCT_MESSAGES.PRODUCT_WEIGHT_MUST_BE_A_POSITIVE_NUMBER,
          },
        },
        width: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_WIDTH_IS_REQUIRED,
          },
          isNumeric: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_WIDTH_MUST_BE_A_NUMBER,
          },

          custom: {
            options: (value: string) => {
              return Number(value) >= 1;
            },
            errorMessage:
              PRODUCT_MESSAGES.PRODUCT_WIDTH_MUST_BE_A_POSITIVE_NUMBER,
          },
        },
        height: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_HEIGHT_IS_REQUIRED,
          },
          isNumeric: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_HEIGHT_MUST_BE_A_NUMBER,
          },

          custom: {
            options: (value: string) => {
              return Number(value) >= 1;
            },
            errorMessage:
              PRODUCT_MESSAGES.PRODUCT_HEIGHT_MUST_BE_A_POSITIVE_NUMBER,
          },
        },
        category_id: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.CATEGORY_IS_REQUIRED,
          },
          isString: {
            errorMessage: PRODUCT_MESSAGES.CATEGORY_MUST_BE_A_STRING,
          },
          custom: {
            options: (value: string) => {
              if (!ObjectId.isValid(value)) {
                throw new Error(
                  PRODUCT_MESSAGES.CATEGORY_MUST_BE_A_VALID_OBJECT_ID
                );
              }
              return true;
            },
          },
        },
        ship_category_id: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.SHIP_CATEGORY_ID_IS_REQUIRED,
          },
          isString: {
            errorMessage: PRODUCT_MESSAGES.SHIP_CATEGORY_ID_MUST_BE_A_STRING,
          },
          custom: {
            options: (value: string) => {
              if (!ObjectId.isValid(value)) {
                throw new Error(
                  PRODUCT_MESSAGES.SHIP_CATEGORY_ID_MUST_BE_A_VALID_OBJECT_ID
                );
              }
              return true;
            },
          },
        },
        medias: {
          isArray: {
            errorMessage: PRODUCT_MESSAGES.MEDIAS_MUST_BE_AN_ARRAY,
          },
          custom: {
            options: (value) => {
              //lấy mảng các key của MediaType(enum)
              const MediaTypeArray = Object.keys(MediaType).filter(
                (key) => !isNaN(Number(key))
              );
              if (
                value.some((item: any) => {
                  return (
                    typeof item.url !== "string" ||
                    !MediaTypeArray.includes(String(item.type))
                  );
                })
              ) {
                throw new Error(PRODUCT_MESSAGES.MEDIAS_IS_INVALID);
              }

              return true;
            },
          },
        },
      },
      ["body"]
    )
  );
  ```

## medias collection setup

- khi mình tạo `product` thì các` hình ảnh sản phẩm` sẽ cần phải lưu lại, ta sẽ tạo table `ProductMedia`

  - vào `folder schemas` tạo file `ProductMedia.schema.ts` để định nghĩa 1 object `ProductMedia` trông như nào

  ```ts
  import { ObjectId } from "mongodb";
  import { Media } from "../Other";

  interface ProductMediaType {
    _id?: ObjectId;
    product_id: ObjectId;
    media: Media;
  }

  export default class ProductMedia {
    _id?: ObjectId;
    product_id: ObjectId;
    media: Media;
    constructor(productMedia: ProductMedia) {
      this._id = productMedia._id || new ObjectId();
      this.product_id = productMedia.product_id;
      this.media = productMedia.media;
    }
  }
  ```

- tạo get instance cho `ProductMedia` trong `database.services.ts`

  ```ts
  get ProductMedia(): Collection<ProductMedia> {
    return this.db.collection(process.env.DB_PRODUCT_MEDIA_COLLECTION as string)
  }
  ```

- tạo `DB_PRODUCT_MEDIA_COLLECTION = 'product_media'` trong `.env` và reset lại server

## tiếp tục xử lý route `create product`

- tạo `createProductController` trong `products.controllers.ts`

  ```ts
  import { Request, Response } from "express";
  import HTTP_STATUS from "~/constants/httpStatus";
  import { ParamsDictionary } from "express-serve-static-core";
  import { CreateProductReqBody } from "~/models/requests/Product.request";
  import { PRODUCT_MESSAGES, USERS_MESSAGES } from "~/constants/messages";
  import usersService from "~/services/users.services";
  import { ErrorWithStatus } from "~/models/Errors";
  export const createProductController = async (
    req: Request<ParamsDictionary, any, CreateProductReqBody>,
    res: Response
  ) => {
    const productInfor = req.body;
    const { user_id } = req.decoded_authorization;
    const isUserAdmin = await usersService.isAdmin(user_id);
    if (isUserAdmin) {
      const result = await productService.createProduct(productInfor); //chưa làm
      return res.status(HTTP_STATUS.CREATED).json({
        message: PRODUCT_MESSAGES.CREATE_PRODUCT_SUCCESS,
        data: result,
      });
    } else {
      throw new ErrorWithStatus({
        message: USERS_MESSAGES.USER_IS_NOT_ADMIN,
        status: HTTP_STATUS.FORBIDDEN,
      });
    }
  };
  ```

- tạo `products.services.ts` để lưu `productService` và làm method `createProduct`, để lưu thông tin sản phẩm và thông tin media

```ts
import { CreateProductReqBody } from "~/models/requests/Product.request";
import databaseService from "./database.services";
import Product from "~/models/schemas/Product.schema";
import { ObjectId } from "mongodb";
import ProductMedia from "~/models/schemas/ProductMedia.schema";

class ProductService {
  async createProduct(product: CreateProductReqBody) {
    // tạo product
    //trước tiên thì nhớ rằng product của ta sẽ không lưu media nên ta sẽ loại bỏ prop media
    const { medias, ...productInfo } = product; // tách media ra khỏi product
    //và vì khi người dùng gữi lên thì thông tin chỉ là string nên ta phải chuyển
    //brand_id và category_id, ship_category_id về dạng ObjectId
    const result = await databaseService.Products.insertOne(
      new Product({
        ...productInfo,
        brand_id: new ObjectId(product.brand_id),
        category_id: new ObjectId(product.category_id),
        ship_category_id: new ObjectId(product.ship_category_id),
      })
    );
    result.insertedId;
    // lưu media vào collection ProductMedia
    // maping các media thành dạng productMedia(có hình 13 mô tả)
    const mediasToSave = medias.map((media) => ({
      product_id: result.insertedId,
      media,
    })) as ProductMedia[];
    const mediaResult = await databaseService.ProductMedia.insertMany(
      mediasToSave
    );
    return result;
  }
}

const productService = new ProductService();
export default productService;
```

hình ảnh giải thích đoạn `mapping`
![alt text](image-13.png)

- test code
  - chưa login
    ![alt text](image-12.png)
  - medias type sai và thiếu price
    ![alt text](image-14.png)
  - đầy đủ
    ![alt text](image-15.png)
  - kiểm tra trong `mongo`
    - kiểm tra table `products`
      ![alt text](image-16.png)
    - kiểm tra table `product_media`
      ![alt text](image-17.png)

## API get product by id

- ở phần này ta sẽ get product và lấy thêm cả các thông tin media của product đó thông qua aggregation `lookup` của `mongo`

- tạo route `get product by id` trong `product.routes.ts`

  ```ts
  /*
  Description: get a product by id
      path: /products/:id
      method: GET
  */
  productsRouter.get(
    "/:id",
    getProductByIdValidator,
    wrapAsync(getProductByIdController)
  );
  ```

- tạo `getProductByIdValidator` trong `products.middlewares.ts`

  ```ts
  export const getProductByIdValidator = validate(
    checkSchema(
      {
        id: {
          notEmpty: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_ID_IS_REQUIRED,
          },
          isString: {
            errorMessage: PRODUCT_MESSAGES.PRODUCT_ID_MUST_BE_A_STRING,
          },
          custom: {
            options: (value: string) => {
              if (!ObjectId.isValid(value)) {
                throw new Error(
                  PRODUCT_MESSAGES.PRODUCT_ID_MUST_BE_A_VALID_OBJECT_ID
                );
              }
              return true;
            },
          },
        },
      },
      ["params"]
    )
  );
  ```

- định nghĩa request Param cho `getProductById` trong `Product.request.ts`

  ```ts
  import { ParamsDictionary } from "express-serve-static-core";

  export interface getProductByIdReqParams extends ParamsDictionary {
    id: string;
  }
  ```

- tạo controller cho `getProductByIdController` trong `products.controllers.ts`

  ```ts
  export const getProductByIdController = async (
    req: Request<getProductByIdReqParams>,
    res: Response
  ) => {
    const { id } = req.params;
    const product = await productService.getProductById(id); //chưa làm
    return res.status(HTTP_STATUS.OK).json({
      message: PRODUCT_MESSAGES.GET_PRODUCT_SUCCESS,
      data: product,
    });
  };
  ```

### tìm hiểu về aggregation trong mongo trước khi làm `getProductById`

- trong mongo cung cấp cho ta các build-in-func để ta join select các bảng với nhau nhưng sql, nhưng có vẽ sẽ khó sử dụng hơn một tý
- ta vào mongoCompass > product > aggregation
  ![alt text](image-18.png)
- bấm dấu + để tạo 1 stage mới
- chọn `match` (giống where) để tìm product theo \_id
  ![alt text](image-24.png)
- chọn `lookup` để join 2 bảng với nhau
  ![alt text](image-19.png)
  - trong đó:
    - from: là bảng mà ta muốn join
    - localField: là field của bảng hiện tại mà ta muốn join
    - foreignField: là field của bảng mà ta muốn join
    - as: là tên của field sau khi join
- như ta thấy `medias_infor` có dạng `{_id, product_id, media}[]`
  nhưng khi gữi chon frontend thì ta chỉ cần `media[]` nên ta sẽ dùng `project`(phép chiếu Pi) để chọn ra những `field` mà ta muốn
- cũng như maping lại `medias`
  ![alt text](image-20.png)

  - trong map ta có:

    - input: là mảng cần map
    - as: là tên của mỗi pt trong mảng cần map
    - in: là phần logic để map

      ```json
      {
        "medias": {
          "$map": {
            "input": "$medias_infor",
            "as": "media",
            "in": "$$media.media"
          }
        },

        "_id": 1,
        "name": 1,
        "quantity": 1,
        "price": 1,
        "description": 1,
        "rating_number": 1,
        "brand_id": 1,
        "origin": 1,
        "volume": 1,
        "weight": 1,
        "height": 1,
        "width": 1,
        "sold": 1,
        "status": 1,
        "category_id": 1,
        "ship_category_id": 1
      }
      ```

  - cuối cùng ta lấy code ra để dùng bằng nút `export`
    ![alt text](image-21.png)

### làm tiếp getProductById service

- làm `getProductById` trong `products.services.ts`

```ts
  async getProductById(id: string) {
    //aggregate là đoạn ta đã copy từ việc export
    return await databaseService.Products.aggregate(
      [
        {
          $match: {
            _id: new ObjectId(id) //đưa vào id  product cần tìm
          }
        },
        {
          $lookup: {
            from: 'product_media',
            localField: '_id',
            foreignField: 'product_id',
            as: 'medias_infor'
          }
        },
        {
          $project: {
            medias: {
              $map: {
                input: '$medias_infor',
                as: 'media',
                in: '$$media.media'
              }
            },
            _id: 1,
            name: 1,
            quantity: 1,
            price: 1,
            description: 1,
            rating_number: 1,
            brand_id: 1,
            origin: 1,
            volume: 1,
            weight: 1,
            height: 1,
            width: 1,
            sold: 1,
            status: 1,
            category_id: 1,
            ship_category_id: 1
          }
        }
      ],
      { maxTimeMS: 60000, allowDiskUse: true }
    ).toArray() //phải dùng converse từ json thành mảng nhé
    if (result.length === 0)
      throw new ErrorWithStatus({
        message: PRODUCT_MESSAGES.PRODUCT_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    return result[0]//vì tìm 1 nên trả về pt đầu tiên
  }
```

- kết quả thu về
  ![alt text](image-23.png)
- nếu id sai thì
  ![alt text](image-25.png)

## API get all product có phân trang

- mình sẽ nạp thêm 1 vài sản phẩm để test
- xóa các product trong `mongo` để
- lấy hình trong thư mục hình ảnh bỏ vào folder `images`
- dùng api create product để tạo thêm các sản phẩm sau

  ```json
  //sp1
  {
      "name": "Đồng Tiền Bủn Comfy Essential Jeans - Black Wash",
      "quantity": 10,
      "price": 210000,
      "description": "chiếc quần này sẽ làm bạn trở thành rock start bủn bủn lmao",
      "brand_id": "66c818ca7498ba30b809d449",
      "origin": "Việt Nam",
      "volume": 1,
      "weight": 1,
      "width": 36.2,
      "height": 106,
      "category_id": "66c831b88a4e20b5e579786f",
      "ship_category_id": "66c831b88a4e20b5e579786f",
      "medias": [
          {
              "url": "http://localhost:3000/static/image/39a1745c515712added850201.jpg",
              "type": 0
          }
      ]
  }
  //sp2
  {
      "name": "Đồng Tiền Bủn Áo Phục Hưng Pháp",
      "quantity": 15,
      "price": 250000,
      "description": "Chiếc áo này làm cho bạn tự tin hơn",
      "brand_id": "66c818ca7498ba30b809d449",
      "origin": "Việt Nam",
      "volume": 1,
      "weight": 1,
      "width": 36.2,
      "height": 106,
      "category_id": "66c831b88a4e20b5e579786f",
      "ship_category_id": "66c831b88a4e20b5e579786f",
      "medias": [
          {
              "url": "http://localhost:3000/static/image/901b1eaccc388026a80fece00.jpg",
              "type": 0
          }
      ]
  }
  //sp3
  {
      "name": "Quần 5 con đường jean xám lông chuột",
      "quantity": 15,
      "price": 250000,
      "description": "Quần rách vài chỗ nhưng xài được",
      "brand_id": "66c818d97498ba30b809d44a",
      "origin": "Việt Nam",
      "volume": 1,
      "weight": 1,
      "width": 36.2,
      "height": 106,
      "category_id": "66c831b88a4e20b5e579786f",
      "ship_category_id": "66c831b88a4e20b5e579786f",
      "medias": [
          {
              "url": "http://localhost:3000/static/image/901b1eaccc388026a80fece0a.jpg",
              "type": 0
          }
      ]
  }
  //sp4:
  {
      "name": "Quần 5 con đường jean rách hình trái tim ở mông",
      "quantity": 3,
      "price": 550000,
      "description": "Quần này rất được lòng chị em phụ nữ",
      "brand_id": "66c818d97498ba30b809d44a",
      "origin": "Việt Nam",
      "volume": 1,
      "weight": 1,
      "width": 36.2,
      "height": 106,
      "category_id": "66c831b88a4e20b5e579786f",
      "ship_category_id": "66c831b88a4e20b5e579786f",
      "medias": [
          {
              "url": "http://localhost:3000/static/image/901b1eaccc388026a80fece0b.jpg",
              "type": 0
          }
      ]
  }
  //sp5:
  {
      "name": "Quần Bố Bụi - trắng hôi có râu",
      "quantity": 3,
      "price": 570000,
      "description": "Chiếc quần thoải mái cho ngày dài nhảy dây",
      "brand_id": "66c818e27498ba30b809d44b",
      "origin": "Việt Nam",
      "volume": 1,
      "weight": 1,
      "width": 36.2,
      "height": 106,
      "category_id": "66c831b88a4e20b5e579786f",
      "ship_category_id": "66c831b88a4e20b5e579786f",
      "medias": [
          {
              "url": "http://localhost:3000/static/image/901b1eaccc388026a80fece08.jpg",
              "type": 0
          }
      ]
  }
  //sp5
  {
      "name": "Quần Bố Bụi - đen hôi có râu",
      "quantity": 20,
      "price": 570000,
      "description": "Chiếc quần thoải mái cho ngày dài nhảy dây",
      "brand_id": "66c818e27498ba30b809d44b",
      "origin": "Việt Nam",
      "volume": 1,
      "weight": 1,
      "width": 36.2,
      "height": 106,
      "category_id": "66c831b88a4e20b5e579786f",
      "ship_category_id": "66c831b88a4e20b5e579786f",
      "medias": [
          {
              "url": "http://localhost:3000/static/image/901b1eaccc388026a80fece09.jpg",
              "type": 0
          }
      ]
  }
  //sp6
  {
      "name": "Áo xám đen thui tình iu thúi quắc",
      "quantity": 10,
      "price": 200000,
      "description": "Chiếu áo này không có gì đặc biệt, phù hợp cho người không muốn gì đặc biệt",
      "brand_id": "66c818e27498ba30b809d44b",
      "origin": "Việt Nam",
      "volume": 1,
      "weight": 1,
      "width": 36.2,
      "height": 106,
      "category_id": "66c831b88a4e20b5e579786f",
      "ship_category_id": "66c831b88a4e20b5e579786f",
      "medias": [
          {
              "url": "http://localhost:3000/static/image/901b1eaccc388026a80fece03.jpg",
              "type": 0
          }
      ]
  }
  ```

- tạo route `get all product` trong `product.routes.ts`

  ```ts
  /*
  Description: get all products with pagination
      path: /products/?page&limit
      method: GET
      
  */
  productsRouter.get("/", wrapAsync(getAllProductController));
  ```

- định nghĩa `QueryReq` cho getAllProduct

  ```ts
  export interface getAllProductReqQuery {
    page: string; //vì từ client gữi lên là string
    limit: string;
  }
  ```

- tạo `getAllProductController` trong `products.controllers.ts`

  ```ts
  export const getAllProductController = async (
    req: Request<ParamsDictionary, any, any, getAllProductReqQuery>,
    res: Response
  ) => {
    const page = Number(req.query.page);
    const limit = Number(req.query.limit);
    const products = await productService.getAllProduct({ page, limit }); //chưa làm
    return res.status(HTTP_STATUS.OK).json({
      message: PRODUCT_MESSAGES.GET_PRODUCTS_SUCCESS,
      data: products,
    });
  };
  ```

- tạo `services getAllProduct` trong `products.services.ts`

  ```ts
  async getAllProduct(query: { page: number; limit: number }) {//thêm prop content để search nếu muốn
    const { page, limit } = query
    const result = await databaseService.Products.find({}) // ở đây có thể làm tính năng search nội dung
    //{ $text: { $search: content } }
      .skip(limit * (page - 1))
      .limit(limit)
      .toArray()
    return result
  }
  ```

  - nếu muốn làm tính năng `search` theo `text content` thì phải thêm vào `database.services.ts`
    ```ts
    async indexProducts() {
      const exists = await this.products.indexExists(['content_text'])
      if (!exists) {
        this.products.createIndex({ content: 'text' }, { default_language: 'none' })
      }
    }
    ```

- test
  - ta có 7 sản phẩm, mỗi lần hiển thị 2
    ![alt text](image-26.png)
    - được 2 sẩn phảm
  - nếu chọn trang 4 thì chỉ có 1 sản phẩm cuối bị dư trong lúc chia
    ![alt text](image-27.png)

## chuyển từ file thành aggreation để lấy nhiều thông tin hơn

- giống như get product by id, ta lấy lại đoạn aggregation trong mongoCompass

  ```ts
  [
    /*bỏ đoạn này vì mình k làm search, mình lấy hết
    {
      $match: {
        _id: new ObjectId(id)
      },
    },*/
    {
      $skip: (page - 1) * limit, //cập nhật
    },
    {
      $limit: limit, // cập nhật
    },
    {
      $lookup: {
        from: "product_media",
        localField: "_id",
        foreignField: "product_id",
        as: "medias_infor",
      },
    },
    {
      $project: {
        medias: {
          $map: {
            input: "$medias_infor",
            as: "media",
            in: "$$media.media",
          },
        },
        _id: 1,
        name: 1,
        quantity: 1,
        price: 1,
        description: 1,
        rating_number: 1,
        brand_id: 1,
        origin: 1,
        volume: 1,
        weight: 1,
        height: 1,
        width: 1,
        sold: 1,
        status: 1,
        category_id: 1,
        ship_category_id: 1,
      },
    },
  ],
    { maxTimeMS: 60000, allowDiskUse: true };
  ```

- kết quả `getAllProduct` thành

  ```ts
  async getAllProduct(query: { page: number; limit: number }) {
      const { page, limit } = query
      const result = await databaseService.Products.aggregate([
        {
          $skip: (page - 1) * limit //cập nhật
        },
        {
          $limit: limit // cập nhật
        },
        {
          $lookup: {
            from: 'product_media',
            localField: '_id',
            foreignField: 'product_id',
            as: 'medias_infor'
          }
        },
        {
          $project: {
            medias: {
              $map: {
                input: '$medias_infor',
                as: 'media',
                in: '$$media.media'
              }
            },
            _id: 1,
            name: 1,
            quantity: 1,
            price: 1,
            description: 1,
            rating_number: 1,
            brand_id: 1,
            origin: 1,
            volume: 1,
            weight: 1,
            height: 1,
            width: 1,
            sold: 1,
            status: 1,
            category_id: 1,
            ship_category_id: 1
          }
        }
      ]).toArray()
      return result
    }
  ```

- test: có full thông tin sản phẩm rồi
  ![alt text](image-28.png)
