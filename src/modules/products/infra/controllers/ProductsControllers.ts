import { Request, Response } from "express";
import { Container } from "typedi";
import ListProductService from "@modules/products/services/ListProductService";
import ShowProductService from "@modules/products/services/ShowProductService";
import CreateProductService from "@modules/products/services/CreateProductService";
import UpdatedProductService from "@modules/products/services/UpdatedProductService";
import DeleteProductService from "@modules/products/services/DeleteProductService";

export default class ProductsController {
  async index(request: Request, response: Response): Promise<Response> {
    const listProductsService = Container.get(ListProductService);
    const products = await listProductsService.execute();
    return response.json(products);
  }

  async show(request: Request, response: Response): Promise<Response> {
    const { id } = request.params;
    const showProductService = Container.get(ShowProductService);
    const product = await showProductService.execute({ id: String(id) });
    return response.json(product);
  }

  async create(request: Request, response: Response): Promise<Response> {
    const { name, price, quantity } = request.body;
    const createProductService = Container.get(CreateProductService);
    const product = await createProductService.execute({ name, price, quantity });
    return response.json(product);
  }

  async update(request: Request, response: Response): Promise<Response> {
    const { id } = request.params;
    const { name, price, quantity } = request.body;
    const updateProductService = Container.get(UpdatedProductService);
    const product = await updateProductService.execute({
      id: String(id),
      name,
      price,
      quantity,
    });
    return response.json(product);
  }

  async delete(request: Request, response: Response): Promise<Response> {
    const { id } = request.params;
    const deleteProductService = Container.get(DeleteProductService);
    await deleteProductService.execute({ id: String(id) });
    return response.status(204).send([]);
  }
}
