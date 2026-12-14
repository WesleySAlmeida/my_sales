import AppError from "@shared/errors/AppError";

import FakeProductsRepository from "../domains/repositories/fakes/FakeProductsRepository";

import DeleteProductService from "./DeleteProductService";

import {
  mockInvalidate,
} from "@shared/cache/__mocks__/RedisCache";

jest.mock("@shared/cache/RedisCache", () =>
  require("@shared/cache/__mocks__/RedisCache")
);

let deleteProduct: DeleteProductService;
let fakeProductsRepository: FakeProductsRepository;

describe("DeleteProductService", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockInvalidate.mockResolvedValue(undefined);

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
    ).rejects.toMatchObject({
      message: "Product not found",
      statusCode: 404,
    });

    expect(mockInvalidate).not.toHaveBeenCalled();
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

    expect(mockInvalidate).toHaveBeenCalledTimes(1);

    expect(mockInvalidate).toHaveBeenCalledWith(
      "api-mysales-PRODUCT-LIST"
    );
  });
});
