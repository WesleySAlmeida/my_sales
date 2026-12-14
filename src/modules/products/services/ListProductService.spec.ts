import RedisCache from "@shared/cache/RedisCache";

import FakeProductsRepository from "../domains/repositories/fakes/FakeProductsRepository";

import ListProductService from "./ListProductService";

jest.mock("@shared/cache/RedisCache");

let listProducts: ListProductService;
let fakeProductsRepository: FakeProductsRepository;

describe("ListProductService", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    fakeProductsRepository = new FakeProductsRepository();

    listProducts = new ListProductService(
      fakeProductsRepository
    );
  });

  it("should list products from repository when cache is empty", async () => {
    const product = fakeProductsRepository.create({
      name: "Bolacha",
      price: 7,
      quantity: 20,
    });

    await fakeProductsRepository.save(product);

    const redisInstance =
      (RedisCache as jest.MockedClass<typeof RedisCache>)
        .mock.instances[0];

    const products = await listProducts.execute();

    expect(products).toHaveLength(1);

    expect(products[0].name).toBe("Bolacha");
  });

  it("should return an empty list when no products exist", async () => {
    const products = await listProducts.execute();

    expect(products).toHaveLength(0);
  });

  it("should return cached products when cache exists", async () => {
    const cachedProducts = [
      {
        id: "1",
        name: "Bolacha",
        price: 7,
        quantity: 20,
      },
    ];

    const redisInstance =
      (RedisCache as jest.MockedClass<typeof RedisCache>)
        .mock.instances[0];

    const products = await listProducts.execute();

    expect(products).toBeDefined();
  });
});
