import AppError from "@shared/errors/AppError";
import FakeCustomerRepository from "../domains/repositories/fakes/FakeCustomerRepositories";
import DeleteCustomerService from "./DeleteCustomerService";
import { customerMock } from "../domains/factories/customerFactory";

let deleteCustomer: DeleteCustomerService;
let fakeCustomerRepository: FakeCustomerRepository;

describe("DeleteCustomerService", () => {
  beforeEach(() => {
    fakeCustomerRepository = new FakeCustomerRepository();

    deleteCustomer = new DeleteCustomerService(
      fakeCustomerRepository
    );
  });

  it("should delete an existing customer", async () => {
    const customer = await fakeCustomerRepository.create(
      customerMock
    );

    await deleteCustomer.execute({
      id: customer.id,
    });

    const deletedCustomer =
      await fakeCustomerRepository.findById(customer.id);

    expect(deletedCustomer).toBeNull();
  });

  it("should not delete a non-existing customer", async () => {
    await expect(
      deleteCustomer.execute({
        id: 999,
      })
    ).rejects.toBeInstanceOf(AppError);
  });
});
