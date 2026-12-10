namespace MiniStore.Core.Exceptions;

public class DuplicateCategoryNameException : Exception
{
    public DuplicateCategoryNameException(Exception innerException)
        : base("A category with this name already exists.", innerException)
    {
    }
}
