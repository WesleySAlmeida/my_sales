import AppError from "@shared/errors/AppError";
import RedisCache from "@shared/cache/RedisCache";

import FakeProductsRepository from "../domains/repositories/fakes/FakeProductsRepository";

import DeleteProductService from "./DeleteProductService";

jest.mock("@shared/cache/RedisCache");

let deleteProduct: DeleteProductService;
let fakeProductsRepository: FakeProductsRepository;

describe("DeleteProductService", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    fakeProductsRepository = new FakeProductsRepository();

    deleteProduct = new DeleteProductService(
      fakeProductsRepository
    );
  });

  it("should delete an existing product", async () => {
    const product = fakeProductsRepository.create({
      name: "Bolacha",
      price: 7,
      quantity: 20,
    });

    await fakeProductsRepository.save(product);

    await deleteProduct.execute({
      id: product.id,
    });

    const deletedProduct =
      await fakeProductsRepository.findById(product.id);

    expect(deletedProduct).toBeNull();
  });

  it("should not delete a non-existing product", async () => {
    await expect(
      deleteProduct.execute({
        id: "999",
      })
    ).rejects.toBeInstanceOf(AppError);
  });

  it("should invalidate cache when deleting product", async () => {
    const product = fakeProductsRepository.create({
      name: "Bolacha",
      price: 7,
      quantity: 20,
    });

    await fakeProductsRepository.save(product);

    await deleteProduct.execute({
      id: product.id,
    });

    const redisInstance =
      (RedisCache as jest.MockedClass<typeof RedisCache>)
        .mock.instances[0];

    expect(redisInstance.invalidate).toHaveBeenCalledWith(
      "api-mysales-PRODUCT-LIST"
    );
  });
});
